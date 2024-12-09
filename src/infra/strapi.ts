import { Competition as CompetitionModel } from '@/domain/model/Competition'
import { strapiAxiosInstance } from './axios'
import { Application as ApplicationModel } from '@/domain/model/Application'
import { Result as ResultModel } from '@/domain/model/Result'
import { BlocksContent } from '@strapi/blocks-react-renderer'
type Data<T> = {
  id: string
  attributes: T
}

interface Result {
  uid: string
  formId: string
  sheetColumnMap: Record<string, any>
  attributeDisplayNameMap: Record<string, any>
  competition: {
    data: Data<Competition>
  }
}

interface Competition {
  name: string
  nameZh: string
  nameEn: string
}

interface Application {
  uid: string
  name: string
  formId: string
  sheetColumnMap: Record<string, string>
  attributeDisplayNameMap: Record<string, any>
  description: BlocksContent
  competition: {
    data: Data<Competition>
  }
}

export class Strapi {
  async getApplicationByUid(Uid: string): Promise<ApplicationModel | null> {
    const response = await strapiAxiosInstance.get<{
      data: Data<Application>[]
    }>(`/competition-applications?filters[uid][$eq]=${Uid}&populate=*`)
    const result = response.data?.data?.[0]?.attributes

    if (result) {
      console.log('%cStrapi.ts line:26 result', 'color: #007acc;', result)
      const competition = new CompetitionModel(
        result.competition.data.attributes.name,
        result.competition.data.attributes.nameZh,
        result.competition.data.attributes.nameEn
      )
      const {
        uid,
        formId,
        sheetColumnMap,
        attributeDisplayNameMap,
        description,
      } = result
      return new ApplicationModel(
        uid,
        competition,
        formId,
        sheetColumnMap,
        attributeDisplayNameMap,
        description
      )
    }
    return null
  }

  async getApplicationByFormId(
    formId: string
  ): Promise<ApplicationModel | null> {
    const response = await strapiAxiosInstance.get<{
      data: Data<Application>[]
    }>(`/competition-applications?filters[formId][$eq]=${formId}&populate=*`)
    const result = response.data?.data?.[0]?.attributes

    if (result) {
      console.log('%cStrapi.ts line:26 result', 'color: #007acc;', result)
      const competition = new CompetitionModel(
        result.competition.data.attributes.name,
        result.competition.data.attributes.nameZh,
        result.competition.data.attributes.nameEn
      )
      const {
        uid,
        formId,
        sheetColumnMap,
        attributeDisplayNameMap,
        description,
      } = result
      return new ApplicationModel(
        uid,
        competition,
        formId,
        sheetColumnMap,
        attributeDisplayNameMap,
        description
      )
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
          data.competition.data.attributes.name,
          data.competition.data.attributes.nameZh,
          data.competition.data.attributes.nameEn
        )
        const {
          uid,
          formId,
          sheetColumnMap,
          attributeDisplayNameMap,
          description,
        } = data
        return new ApplicationModel(
          uid,
          competition,
          formId,
          sheetColumnMap,
          attributeDisplayNameMap,
          description
        )
      }) || []
    )
  }

  async getAllCompetitions(): Promise<CompetitionModel[]> {
    const response = await strapiAxiosInstance.get<{
      data: Data<Competition>[]
    }>(`/competitions?populate=*`)
    return (
      response.data?.data?.map?.((row) => {
        const data = row.attributes
        const competition = new CompetitionModel(
          data.name,
          data.nameZh,
          data.nameEn
        )
        return competition
      }) || []
    )
  }

  async getResultByUid(uid: string): Promise<ResultModel | null> {
    const response = await strapiAxiosInstance.get<{
      data: Data<Result>[]
    }>(`/competition-results?filters[uid][$eq]=${uid}&populate=*`)
    const data = response.data?.data?.[0]?.attributes

    if (data) {
      console.log('%cStrapi.ts line:26 result', 'color: #007acc;', data)
      const competition = new CompetitionModel(
        data.competition.data.attributes.name,
        data.competition.data.attributes.nameZh,
        data.competition.data.attributes.nameEn
      )
      const result = new ResultModel(
        data.uid,
        competition,
        data.formId,
        data.sheetColumnMap,
        data.attributeDisplayNameMap
      )
      return result
    }
    return null
  }

  async getResultByFormId(formId: string): Promise<ResultModel | null> {
    const response = await strapiAxiosInstance.get<{
      data: Data<Result>[]
    }>(`/competition-results?filters[formId][$eq]=${formId}&populate=*`)
    const data = response.data?.data?.[0]?.attributes

    if (data) {
      console.log('%cStrapi.ts line:26 result', 'color: #007acc;', data)
      const competition = new CompetitionModel(
        data.competition.data.attributes.name,
        data.competition.data.attributes.nameZh,
        data.competition.data.attributes.nameEn
      )
      const result = new ResultModel(
        data.uid,
        competition,
        data.formId,
        data.sheetColumnMap,
        data.attributeDisplayNameMap
      )
      return result
    }
    return null
  }

  async getAllResults(): Promise<ResultModel[]> {
    const response = await strapiAxiosInstance.get<{
      data: Data<Result>[]
    }>(`/competition-results?populate=*`)
    return (
      response.data?.data?.map?.((row) => {
        const data = row.attributes

        const competition = new CompetitionModel(
          data.competition.data.attributes.name,
          data.competition.data.attributes.nameZh,
          data.competition.data.attributes.nameEn
        )
        const result = new ResultModel(
          data.uid,
          competition,
          data.formId,
          data.sheetColumnMap,
          data.attributeDisplayNameMap
        )
        return result
      }) || []
    )
  }
}
