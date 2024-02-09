import { Competitor } from '@/domain/model/Competitor'

export interface GetCompetitorsUseCase {
  execute(
    participantNameEn: string,
    birthDate: Date,
    formId: string
  ): Promise<Competitor[]>
}
