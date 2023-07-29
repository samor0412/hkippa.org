import dayjs from "dayjs";
import { FORMS, FORM_IDS } from "../constants";
import { FormRepository } from "../repository/form";
import { JotformService } from "./jotform";

interface GetSubmitionProps {
    participantNameEn: string;
    birthDate: string;
}

export class FormService {
    jotformService: JotformService;

    constructor({ jotformService }: { jotformService: JotformService }) {
        this.jotformService = jotformService;
    }

    async getSubmitions({ participantNameEn, birthDate }: GetSubmitionProps) {
        const formRepository = new FormRepository({ jotformService: this.jotformService });

        console.log('getSubmitions: get submission from repo with', { participantNameEn, birthDate })
        const submissions = await formRepository.getSubmissionsByFormIds(FORM_IDS);

        console.log('getSubmitions: filtering submission')
        return submissions.filter((submission) => submission.participantNameEn?.toLowerCase()?.trim() === participantNameEn?.toLowerCase()?.trim() && dayjs(submission.birthDate).isSame(dayjs(birthDate), 'day'))
    }

    async syncForm() {
        const formRepository = new FormRepository({ jotformService: this.jotformService });

        const promises = []
        for (const form of FORMS) {
            promises.push(this.jotformService.getSubmissionsByFormId(form.id).then(submissions => submissions.map(submission => ({ ...submission, competitionName: form.name }))))
        }

        const submissions = (await Promise.all(promises)).flat()
        formRepository.saveSubmissions(submissions);
    }
}