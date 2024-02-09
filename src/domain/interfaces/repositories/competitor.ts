import { Competition } from '@/domain/model/Competition'
import { Competitor } from '@/domain/model/Competitor'

export interface CompetitorRepository {
  getByNameAndDOB(
    participantNameEn: string,
    birthDate: Date,
    competition: Competition
  ): Promise<Competitor[]>

  syncFromExternalSource(competition: Competition): Promise<void>
}
