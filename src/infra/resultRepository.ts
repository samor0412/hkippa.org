import { Result as ResultModel } from '@/domain/model/Result'
import { Strapi } from './strapi'
import { AxiosError } from 'axios'
import { axioErrorHandling } from './axios'
import { ResultRepository as ResultRepositoryInterface } from '@/domain/interfaces/repositories/result'

export class ResultRepository implements ResultRepositoryInterface {
  constructor(private strapi: Strapi = new Strapi()) {}

  async getByUid(uid: string): Promise<ResultModel | null> {
    try {
      const competition = await this.strapi.getResultByUid(uid)
      return competition
    } catch (err) {
      if (err instanceof AxiosError) {
        axioErrorHandling(err)
      }
      throw err
    }
  }

  async getByFormId(formId: string): Promise<ResultModel | null> {
    try {
      const competition = await this.strapi.getResultByFormId(formId)
      return competition
    } catch (err) {
      if (err instanceof AxiosError) {
        axioErrorHandling(err)
      }
      throw err
    }
  }

  async getAll(): Promise<ResultModel[]> {
    try {
      return this.strapi.getAllResults()
    } catch (err) {
      if (err instanceof AxiosError) {
        axioErrorHandling(err)
      }
      throw err
    }
  }
}
