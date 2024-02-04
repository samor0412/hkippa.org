import { strapiAxiosInstance } from '../common/axios'

type SubmissionForm = {
  jotformId: string
  name: string
  sheetColumnMap: Record<string, any>
}
type SubmissionFormData = {
  id: string
  attributes: SubmissionForm
}
export class StrapiRepository {
  async getSubmissionForms() {
    const response = await strapiAxiosInstance.get<{
      data: SubmissionFormData[]
    }>('/submission-forms')
    const submissionForms = response.data.data.map((row) => row.attributes)
    return submissionForms
  }
}
