import { Competition } from '@/domain/model/Competition'

export interface CompetitionRepository {
  getByFormId(formId: string): Promise<Competition | null>
  getAll(): Promise<Competition[]>
}
