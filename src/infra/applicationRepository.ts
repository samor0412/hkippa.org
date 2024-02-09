import { ApplicationRepository as ApplicationRepositoryInterface } from '@/domain/interfaces/repositories/application'
import {
  Application,
  Application as ApplicationModel,
} from '@/domain/model/Application'
import { RedisClientType } from 'redis'
import { Strapi } from './strapi'
import dayjs from 'dayjs'
import { AxiosError } from 'axios'
import { axioErrorHandling } from './axios'

const FORM_REDIS_KEY = 'strapi'
const APPLICANT_REDIS_KEY = `${FORM_REDIS_KEY}:all_applicants`
const APPLICANT_REDIS_FIELD = `applicants`

interface Applicant {
  formId: string
  competitorNumber: string
  participantNameEn: string
  participantNameZh: string
  birthDate: string
  competitionClass: string
  date: string
  reportTime: string
  competitionTime: string
}

export class ApplicationRepository implements ApplicationRepositoryInterface {
  constructor(private strapi: Strapi = new Strapi()) {}

  async getByFormId(formId: string): Promise<ApplicationModel | null> {
    try {
      const application = await this.strapi.getApplicationByFormId(formId)
      return application
    } catch (err) {
      if (err instanceof AxiosError) {
        axioErrorHandling(err)
      }
      throw err
    }
  }

  async getAll(): Promise<Application[]> {
    try {
      return this.strapi.getAllApplications()
    } catch (err) {
      if (err instanceof AxiosError) {
        axioErrorHandling(err)
      }
      throw err
    }
  }
}
