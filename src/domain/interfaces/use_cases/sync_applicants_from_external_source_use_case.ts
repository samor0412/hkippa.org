import { Application } from '@/domain/model/Application'

export interface SyncApplicantsFromExternalSourceUseCase {
  execute(applications: Application): Promise<void>
}
