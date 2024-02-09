import { Applicant } from '@/domain/model/Applicant'
import { Application } from '@/domain/model/Application'

export interface ApplicantRepository {
  getApplicants(
    participantNameEn: string,
    birthDate: Date,
    application: Application
  ): Promise<Applicant[]>
}
