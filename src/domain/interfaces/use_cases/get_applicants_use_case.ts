import { Applicant } from '@/domain/model/Applicant'

export interface GetApplicantUseCase {
  execute(
    participantNameEn: string,
    birthDate: Date,
    formId: string
  ): Promise<Applicant[]>
}
