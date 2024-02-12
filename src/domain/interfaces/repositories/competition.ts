import { Competition } from '@/domain/model/Competition'

export interface CompetitionRepository {
  getAll(): Promise<Competition[]>
}
