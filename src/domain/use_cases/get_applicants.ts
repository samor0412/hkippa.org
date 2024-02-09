import { ApplicantRepository } from '../interfaces/repositories/applicant'
import { ApplicationRepository } from '../interfaces/repositories/application'
import { GetApplicantsUseCase } from '../interfaces/use_cases/get_applicants_use_case'
import { Applicant } from '../model/Applicant'

export class GetApplicants implements GetApplicantsUseCase {
  constructor(
    private applicantRepository: ApplicantRepository,
    private applicationRepository: ApplicationRepository
  ) {}

  async execute(
    participantNameEn: string,
    birthDate: Date,
    formId: string
  ): Promise<Applicant[]> {
    const application = await this.applicationRepository.getByFormId(formId)
    if (!application) {
      return []
    }

    return this.applicantRepository.getAll(
      participantNameEn,
      birthDate,
      application
    )
  }
}
