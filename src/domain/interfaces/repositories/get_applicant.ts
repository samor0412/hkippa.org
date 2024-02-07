import { Applicant } from '@/domain/model/Applicant'

export interface ApplicantRepository {
  getApplicants(
    participantNameEn: string,
    birthDate: Date,
    formId: string
  ): Promise<Applicant[]>
}
