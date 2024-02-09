import { ApplicantRepository } from '../interfaces/repositories/applicant'
import { ApplicationRepository } from '../interfaces/repositories/application'
import { GetApplicantUseCase } from '../interfaces/use_cases/get_applicants_use_case'
import { Applicant } from '../model/Applicant'

export class GetApplicants implements GetApplicantUseCase {
  constructor(
    private applicantRepository: ApplicantRepository,
    private applicationRepository: ApplicationRepository
  ) {}

  async execute(
    participantNameEn: string,
    birthDate: Date,
    formId: string
  ): Promise<Applicant[]> {
    const application = await this.applicationRepository.getApplicationByFormId(
      formId
    )

    if (!application) {
      return []
    }

    return this.applicantRepository.getApplicants(
      participantNameEn,
      birthDate,
      application
    )
  }
}
