import { CompetitionRepository } from '../interfaces/repositories/competition'
import { CompetitorRepository } from '../interfaces/repositories/competitor'
import { GetCompetitorsUseCase } from '../interfaces/use_cases/get_competitors_use_case'
import { Competitor } from '../model/Competitor'

export class GetCompetitors implements GetCompetitorsUseCase {
  constructor(
    private competitorRepository: CompetitorRepository,
    private competitionRepository: CompetitionRepository
  ) {}

  async execute(
    participantNameEn: string,
    birthDate: Date,
    formId: string
  ): Promise<Competitor[]> {
    const competition = await this.competitionRepository.getByFormId(formId)
    if (!competition) {
      return []
    }

    return this.competitorRepository.getByNameAndDOB(
      participantNameEn,
      birthDate,
      competition
    )
  }
}
