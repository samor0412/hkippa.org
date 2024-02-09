import { Competition as CompetitionModel } from '@/domain/model/Competition'
import { strapiAxiosInstance } from './axios'
import { Application as ApplicationModel } from '@/domain/model/Application'
type Data<T> = {
  id: string
  attributes: T
}

interface Application {
  name: string
  formId: string
  sheetColumnMap: Record<string, string>
  competition: { data: Data<{ name: string }> }
}

export class Strapi {
  async getApplicationByFormId(
    formId: string
  ): Promise<ApplicationModel | null> {
    const response = await strapiAxiosInstance.get<{
      data: Data<Application>[]
    }>(`/competition-applications?filters[formId][$eq]=${formId}&populate=*`)
    const result = response.data?.data?.[0].attributes

    if (result) {
      console.log('%cStrapi.ts line:26 result', 'color: #007acc;', result)
      const competition = new CompetitionModel(
        result.competition.data.attributes.name
      )
      const { formId, sheetColumnMap } = result
      return new ApplicationModel(competition, formId, sheetColumnMap)
    }
    return null
  }

  async getAllApplications(): Promise<ApplicationModel[]> {
    const response = await strapiAxiosInstance.get<{
      data: Data<Application>[]
    }>(`/competition-applications?populate=*`)
    return (
      response.data?.data?.map?.((row) => {
        const data = row.attributes
        const competition = new CompetitionModel(
          data.competition.data.attributes.name
        )
        const { formId, sheetColumnMap } = data
        return new ApplicationModel(competition, formId, sheetColumnMap)
      }) || []
    )
  }
}
