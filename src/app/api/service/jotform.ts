import dayjs from "dayjs";
import { FIELD_NAME_COMPETITION_RESULT_KEY_MAP, FIELD_NAME_SUBMISSION_KEY_MAP } from "../constants";
import { CompetitionResult, Submission } from "../types/form";

export class JotformService {
    apiKey: string;
    constructor({ apiKey }: { apiKey: string }) {
        this.apiKey = apiKey;
    }

    async getSubmissionsByFormId(id: string): Promise<Submission[]> {
        // submission id is got by /form
        const response = await fetch(`https://api.jotform.com/form/${id}/submissions?apiKey=${this.apiKey}&limit=1000`)
        const rawData = await response.json();
        return rawData.content
            .filter((content: any) => content.status !== "DELETED")
            .map((rawSubmission: any) => this.transformToSubmission(rawSubmission));
    }

    private transformToSubmission(data: any) {
        const { answers, form_id } = data;
        const result = { formId: form_id } as Submission;

        // pass jotform value to key 
        Object.entries(answers).forEach(([_, answer]) => {
            const text = (answer as any)?.text?.trim()
            const value = (answer as any)?.answer;

            if (value && FIELD_NAME_SUBMISSION_KEY_MAP[text] === 'date') {
                result[FIELD_NAME_SUBMISSION_KEY_MAP[text] as keyof Submission] = dayjs(value).format("MMM D, YYYY");
            } else if (value && FIELD_NAME_SUBMISSION_KEY_MAP[text]) {
                result[FIELD_NAME_SUBMISSION_KEY_MAP[text] as keyof Submission] = value;
            } else {
                return;
            }

        })

        return result;
    }

    async getCompetitionResultsByFormId(id: string): Promise<CompetitionResult[]> {
        // submission id is got by /form
        const response = await fetch(`https://api.jotform.com/form/${id}/submissions?apiKey=${this.apiKey}&limit=1000`)
        const rawData = await response.json();
        return rawData.content
            .filter((content: any) => content.status !== "DELETED")
            .map((rawSubmission: any) => this.transformToCompetitionResult(rawSubmission));
    }

    private transformToCompetitionResult(data: any) {
        const { answers, form_id } = data;
        const result = { formId: form_id } as CompetitionResult;

        // pass jotform value to key 
        Object.entries(answers).forEach(([_, answer]) => {
            const text = (answer as any)?.text?.trim()
            const value = (answer as any)?.answer;

            if (value && FIELD_NAME_COMPETITION_RESULT_KEY_MAP[text]) {
                result[FIELD_NAME_COMPETITION_RESULT_KEY_MAP[text] as keyof CompetitionResult] = value;
            } else {
                return;
            }
        })

        return result;
    }
}