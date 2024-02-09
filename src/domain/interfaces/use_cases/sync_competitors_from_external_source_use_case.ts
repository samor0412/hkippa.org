import { Competitor } from '@/domain/model/Competitor'

export interface SyncCompetitorsFromExternalSourceUseCase {
  execute(competitor: Competitor): Promise<void>
}
