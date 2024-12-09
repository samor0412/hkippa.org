import { Result } from '@/domain/model/Result'

export interface ResultRepository {
  getByFormId(formId: string): Promise<Result | null>
  getByUid(uid: string): Promise<Result | null>
  getAll(): Promise<Result[]>
}
