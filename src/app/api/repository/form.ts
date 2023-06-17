import { JotformService } from "../service/jotform";
import { Submission } from "../types/form";
import _map from 'lodash/map';

let cachedSubmission: Submission[] = [];

export class FormRepository {
    jotformService: JotformService;
    constructor({ jotformService }: { jotformService: JotformService }) {
        this.jotformService = jotformService;
    }

    async getSubmissionsByFormIds(formIds: string[]): Promise<Submission[]> {
        // TODO: redis
        console.log('%cform.ts line:14 cachedSubmission', 'color: #007acc;', _map(submissions, 'participantName'));
        return cachedSubmission.filter(({ formId }) => formIds.includes(formId));
    }

    async saveSubmissions(submissions: Submission[]) {
        // TODO: save in redis
        console.log('%cform.ts line:20 saveSubmissions:', 'color: #007acc;', _map(submissions, 'participantName'));
        cachedSubmission = submissions;
    }
}