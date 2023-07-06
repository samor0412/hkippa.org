import { FIELD_NAME_SUBMISSION_KEY_MAP } from "../constants";
import { Submission } from "../types/form";

export class JotformService {
    apiKey: string;
    constructor({ apiKey }: { apiKey: string }) {
        this.apiKey = apiKey;
    }

    async getSubmissionsByFormId(id: string): Promise<Submission[]> {
        // submission id is got by /form
        const response = await fetch(`https://api.jotform.com/form/${id}/submissions?apiKey=${this.apiKey}&filter={"status":"ACTIVE"}&limit=1000`)
        const rawData = await response.json();

        return rawData.content.map((rawSubmission: any) => this.transformToSubmission(rawSubmission));
    }

    private transformToSubmission(data: any) {
        const { answers, form_id } = data;
        const result = { formId: form_id } as Submission;

        // pass jotform value to key 
        Object.entries(answers).forEach(([key, answer]) => {
            const text = (answer as any)?.text
            const value = (answer as any)?.answer;

            if (key === '1') {
                result.eventName = text;
            } else if (value && FIELD_NAME_SUBMISSION_KEY_MAP[text]) {
                result[FIELD_NAME_SUBMISSION_KEY_MAP[text] as keyof Submission] = value;
            } else {
                return;
            }

        })
        
        // special data transformation
        if (result.birthDate) {
            result.birthDate = (result.birthDate as unknown as any).datetime;
        }

        return result;
    }
}