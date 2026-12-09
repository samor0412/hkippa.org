import { NextRequest, NextResponse } from 'next/server'
import { SyncApplicantsFromExternalSource } from '@/domain/use_cases/sync_applicants_from_external_source'
import { SyncCompetitorsFromExternalSource } from '@/domain/use_cases/sync_competitors_from_external_source'
import { ApplicationRepository } from '@/infra/applicationRepository'
import { ApplicantRepository } from '@/infra/applicantRepository'
import { getRedisClient } from '../repository/redis'
import { CompetitorRepository } from '@/infra/competitorRepository'
import { ResultRepository } from '@/infra/resultRepository'
import { createSingleFlight, sanitizeSyncError } from './syncHelpers'

const runSyncAllForms = createSingleFlight(async (): Promise<void> => {
  const redisClient = await getRedisClient()
  const applicationRepo = new ApplicationRepository()
  const applicantRepo = new ApplicantRepository(redisClient)
  const syncApplicantsFromExternalSource = new SyncApplicantsFromExternalSource(
    applicantRepo,
    applicationRepo
  )
  await syncApplicantsFromExternalSource.execute()

  await new Promise((resolve) => setTimeout(resolve, 500))

  const resultRepo = new ResultRepository()
  const competitorRepo = new CompetitorRepository(redisClient)
  const syncCompetitionsFromExternalSource =
    new SyncCompetitorsFromExternalSource(competitorRepo, resultRepo)
  await syncCompetitionsFromExternalSource.execute()
})

export async function GET(request: NextRequest) {
  console.log('GET sync_external_form')
  const { searchParams } = new URL(request.url)
  const secret = searchParams.get('secret')

  try {
    if (secret === process.env.GET_FORM_SYNC_SECRET) {
      await runSyncAllForms()

      return NextResponse.json({ message: 'OK' })
    } else {
      return NextResponse.json({ error: 'Invalid Secret' }, { status: 500 })
    }
  } catch (error) {
    const { body, httpStatus } = sanitizeSyncError(error)
    console.error('[Error][sync_external_form]', body.error)
    return NextResponse.json(body, { status: httpStatus })
  }
}
