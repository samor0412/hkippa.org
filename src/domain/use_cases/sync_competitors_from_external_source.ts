import { CompetitorRepository } from '@/infra/competitorRepository'
import { CompetitionRepository } from '@/infra/competitionRepository'
import { SyncCompetitorsFromExternalSourceUseCase } from '../interfaces/use_cases/sync_competitors_from_external_source_use_case'

export class SyncCompetitorsFromExternalSource
  implements SyncCompetitorsFromExternalSourceUseCase
{
  constructor(
    private competitorRepository: CompetitorRepository,
    private competitionRepository: CompetitionRepository
  ) {}

  async execute(): Promise<void> {
    const applications = await this.competitionRepository.getAll()
    await Promise.all(
      applications.map(async (application) =>
        this.competitorRepository.syncFromExternalSource(application)
      )
    )
  }
}
