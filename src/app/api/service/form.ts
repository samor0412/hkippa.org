import dayjs from "dayjs";
import { FORM_IDS } from "../constants";
import { FormRepository } from "../repository/form";
import { JotformService } from "./jotform";

interface GetSubmitionProps {
    participantName: string;
    birthDate: string;
}

export class FormService {
    jotformService: JotformService;

    constructor({ jotformService }: { jotformService: JotformService }) {
        this.jotformService = jotformService;
    }

    async getSubmitions({ participantName, birthDate }: GetSubmitionProps) {
        const formRepository = new FormRepository({ jotformService: this.jotformService });

        console.log('getSubmitions: get submission from repo with', { participantName, birthDate })
        const submissions = await formRepository.getSubmissionsByFormIds(FORM_IDS);

        console.log('getSubmitions: filtering submission')
        return submissions.filter((submission) => submission.participantName?.toLowerCase()?.trim() === participantName?.toLowerCase()?.trim() && dayjs(submission.birthDate).isSame(dayjs(birthDate), 'day'))
    }

    async syncForm() {
        const formRepository = new FormRepository({ jotformService: this.jotformService });
        const submissions = (await Promise.all(FORM_IDS.map(id => this.jotformService.getSubmissionsByFormId(id)))).flat();
        formRepository.saveSubmissions(submissions);
    }
}