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
    for (let i = 0; i < results.length; i++) {
      if (i > 0) {
        await new Promise((resolve) => setTimeout(resolve, 500))
      }
      await this.competitorRepository.syncFromExternalSource(results[i])
    }
  }
}
