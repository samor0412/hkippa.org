import { Applicant } from '@/domain/model/Applicant'

export interface GetApplicantsUseCase {
  execute(
    participantNameEn: string,
    birthDate: Date,
    uid: string
  ): Promise<Applicant[]>
}
