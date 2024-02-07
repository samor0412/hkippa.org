import { ApplicantRepository } from '../interfaces/repositories/get_applicant'
import { GetApplicantUseCase } from '../interfaces/use_cases/get_applicants_use_case'
import { Applicant } from '../model/Applicant'

export class GetApplicants implements GetApplicantUseCase {
  constructor(private applicantRepository: ApplicantRepository) {}

  async execute(
    participantNameEn: string,
    birthDate: Date,
    formId: string
  ): Promise<Applicant[]> {
    return this.applicantRepository.getApplicants(
      participantNameEn,
      birthDate,
      formId
    )
  }
}
