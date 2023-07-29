import { JotformService } from "../service/jotform";
import { Submission } from "../types/form";
import _map from 'lodash/map';
import { getRedisClient } from "./redis";


const FORM_REDIS_KEY = 'form';
const SUBMISSIONS_REDIS_KEY = `${FORM_REDIS_KEY}:all_submissions`;
const SUBMISSIONS_REDIS_FIELD = `submissions`;

export class FormRepository {
    jotformService: JotformService;
    constructor({ jotformService }: { jotformService: JotformService }) {
        this.jotformService = jotformService;
    }

    async getSubmissionsByFormIds(formIds: string[]): Promise<Submission[]> {
        const redisClient = await getRedisClient();
        const cachedSubmission = await redisClient.hGet(SUBMISSIONS_REDIS_KEY, SUBMISSIONS_REDIS_FIELD)
        console.log('cachedSubmission from redis ', !!cachedSubmission);

        return cachedSubmission ? (JSON.parse(cachedSubmission) as Submission[]).filter(({ formId }) => formIds.includes(formId)) : [];
    }

    async saveSubmissions(submissions: Submission[]) {
        console.log('saveSubmissions: ', _map(submissions, 'participantNameEn').filter(Boolean));
        const redisClient = await getRedisClient();
        await redisClient.hSet(SUBMISSIONS_REDIS_KEY, { submissions: JSON.stringify(submissions) });
    }
}