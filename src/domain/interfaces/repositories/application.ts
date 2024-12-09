import { Application } from '@/domain/model/Application'

export interface ApplicationRepository {
  getByFormId(formId: string): Promise<Application | null>
  getByFormUid(uid: string): Promise<Application | null>
  getAll(): Promise<Application[]>
}
