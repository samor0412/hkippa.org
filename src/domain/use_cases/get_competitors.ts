import { CompetitionRepository } from '../interfaces/repositories/competition'
import { CompetitorRepository } from '../interfaces/repositories/competitor'
import { ResultRepository } from '../interfaces/repositories/result'
import { GetCompetitorsUseCase } from '../interfaces/use_cases/get_competitors_use_case'
import { Competitor } from '../model/Competitor'

export class GetCompetitors implements GetCompetitorsUseCase {
  constructor(
    private competitorRepository: CompetitorRepository,
    private resultRepository: ResultRepository
  ) {}

  async execute(
    participantNameEn: string,
    birthDate: Date,
    uid: string
  ): Promise<Competitor[]> {
    const result = await this.resultRepository.getByUid(uid)
    if (!result) {
      return []
    }

    return this.competitorRepository.getByNameAndDOB(
      participantNameEn,
      birthDate,
      result
    )
  }
}
