import { ApplicationRepository as ApplicationRepositoryInterface } from '@/domain/interfaces/repositories/application'
import {
  Application,
  Application as ApplicationModel,
} from '@/domain/model/Application'
import { Strapi } from './strapi'
import { AxiosError } from 'axios'
import { axioErrorHandling } from './axios'

export class ApplicationRepository implements ApplicationRepositoryInterface {
  constructor(private strapi: Strapi = new Strapi()) {}

  async getByFormUid(uid: string): Promise<ApplicationModel | null> {
    try {
      const application = await this.strapi.getApplicationByUid(uid)
      return application
    } catch (err) {
      if (err instanceof AxiosError) {
        axioErrorHandling(err)
      }
      throw err
    }
  }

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
