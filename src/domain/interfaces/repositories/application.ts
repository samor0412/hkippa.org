import { Application } from '@/domain/model/Application'

export interface ApplicationRepository {
  getApplicationByFormId(formId: string): Promise<Application | null>
}
