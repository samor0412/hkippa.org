import { Competitor } from '@/domain/model/Competitor'
import { Result } from '@/domain/model/Result'

export interface CompetitorRepository {
  getByNameAndDOB(
    participantNameEn: string,
    birthDate: Date,
    result: Result
  ): Promise<Competitor[]>

  syncFromExternalSource(result: Result): Promise<void>
}
