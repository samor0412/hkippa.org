import { JotformService } from "../service/jotform";
import { Submission } from "../types/form";
import _map from 'lodash/map';
import { redisClient } from "./redis";


const FORM_REDIS_KEY = 'form';
const SUBMISSIONS_REDIS_KEY = `${FORM_REDIS_KEY}:all_submissions`;
const SUBMISSIONS_REDIS_FIELD = `submissions`;

export class FormRepository {
    jotformService: JotformService;
    constructor({ jotformService }: { jotformService: JotformService }) {
        this.jotformService = jotformService;
    }

    async getSubmissionsByFormIds(formIds: string[]): Promise<Submission[]> {
        const cachedSubmission = await redisClient.hGet(SUBMISSIONS_REDIS_KEY, SUBMISSIONS_REDIS_FIELD)
        console.log('%cform.ts line:14 cachedSubmission', 'color: #007acc;', cachedSubmission);

        return cachedSubmission ? (JSON.parse(cachedSubmission) as Submission[]).filter(({ formId }) => formIds.includes(formId)) : [];
    }

    async saveSubmissions(submissions: Submission[]) {
        console.log('%cform.ts line:20 saveSubmissions:', 'color: #007acc;', _map(submissions, 'participantName'));
        await redisClient.hSet(SUBMISSIONS_REDIS_KEY, { submissions: JSON.stringify(submissions) });
    }
}