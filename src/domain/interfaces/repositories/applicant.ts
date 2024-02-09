import { Applicant } from '@/domain/model/Applicant'
import { Application } from '@/domain/model/Application'

export interface ApplicantRepository {
  getAll(
    participantNameEn: string,
    birthDate: Date,
    application: Application
  ): Promise<Applicant[]>

  syncFromExternalSource(application: Application): Promise<void>
}
