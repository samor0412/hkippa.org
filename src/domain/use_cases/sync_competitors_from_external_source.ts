import { CompetitorRepository } from '@/infra/competitorRepository'
import { SyncCompetitorsFromExternalSourceUseCase } from '../interfaces/use_cases/sync_competitors_from_external_source_use_case'
import { ResultRepository } from '../interfaces/repositories/result'

export class SyncCompetitorsFromExternalSource
  implements SyncCompetitorsFromExternalSourceUseCase
{
  constructor(
    private competitorRepository: CompetitorRepository,
    private resultRepository: ResultRepository
  ) {}

  async execute(): Promise<void> {
    const results = await this.resultRepository.getAll()
    await Promise.all(
      results.map(async (result) =>
        this.competitorRepository.syncFromExternalSource(result)
      )
    )
  }
}
