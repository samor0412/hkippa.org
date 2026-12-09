import { ApplicantRepository } from '../interfaces/repositories/applicant'
import { ApplicationRepository } from '../interfaces/repositories/application'
import { SyncApplicantsFromExternalSourceUseCase } from '../interfaces/use_cases/sync_applicants_from_external_source_use_case'

export class SyncApplicantsFromExternalSource
  implements SyncApplicantsFromExternalSourceUseCase
{
  constructor(
    private applicantRepository: ApplicantRepository,
    private applicationRepository: ApplicationRepository
  ) {}

  async execute(): Promise<void> {
    const applications = await this.applicationRepository.getAll()
    for (let i = 0; i < applications.length; i++) {
      if (i > 0) {
        await new Promise((resolve) => setTimeout(resolve, 500))
      }
      await this.applicantRepository.syncFromExternalSource(applications[i])
    }
  }
}
