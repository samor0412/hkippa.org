import { Applicant } from '@/domain/model/Applicant'

export interface GetApplicantsUseCase {
  execute(
    participantNameEn: string,
    birthDate: Date,
    formId: string
  ): Promise<Applicant[]>
}
