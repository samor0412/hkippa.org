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
    await Promise.all(
      applications.map(async (application) =>
        this.applicantRepository.syncFromExternalSource(application)
      )
    )
  }
}
