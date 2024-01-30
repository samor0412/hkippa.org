import { striapiAxiosInstance } from '../common/axios'

type SubmissionForm = { jotformId: string; name: string }
type SubmissionFormData = {
  id: string
  attributes: SubmissionForm
}
export class StriapiRepository {
  async getSubmissionForms() {
    const response = await striapiAxiosInstance.get<{
      data: SubmissionFormData[]
    }>('/submission-forms')
    const submissionForms = response.data.data.map((row) => row.attributes)
    return submissionForms
  }
}
