import {
  Competition,
  Competition as CompetitionModel,
} from '@/domain/model/Competition'
import { Strapi } from './strapi'
import { AxiosError } from 'axios'
import { axioErrorHandling } from './axios'
import { CompetitionRepository as CompetitionRepositoryInterface } from '@/domain/interfaces/repositories/competition'

export class CompetitionRepository implements CompetitionRepositoryInterface {
  constructor(private strapi: Strapi = new Strapi()) {}

  async getByFormId(formId: string): Promise<CompetitionModel | null> {
    try {
      const competition = await this.strapi.getCompetitionByFormId(formId)
      return competition
    } catch (err) {
      if (err instanceof AxiosError) {
        axioErrorHandling(err)
      }
      throw err
    }
  }

  async getAll(): Promise<Competition[]> {
    try {
      return this.strapi.getAllCompetitions()
    } catch (err) {
      if (err instanceof AxiosError) {
        axioErrorHandling(err)
      }
      throw err
    }
  }
}
