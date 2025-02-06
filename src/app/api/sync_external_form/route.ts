import { NextRequest, NextResponse } from 'next/server'
import { SyncApplicantsFromExternalSource } from '@/domain/use_cases/sync_applicants_from_external_source'
import { SyncCompetitorsFromExternalSource } from '@/domain/use_cases/sync_competitors_from_external_source'
import { ApplicationRepository } from '@/infra/applicationRepository'
import { ApplicantRepository } from '@/infra/applicantRepository'
import { getRedisClient } from '../repository/redis'
import { CompetitorRepository } from '@/infra/competitorRepository'
import { ResultRepository } from '@/infra/resultRepository'

export async function GET(request: NextRequest) {
  console.log('GET sync_external_form')
  const { searchParams } = new URL(request.url)
  const secret = searchParams.get('secret')

  try {
    console.log(
      '%csrc/app/api/sync_external_form/route.ts:16 object',
      'color: #007acc;',
      process.env.GET_FORM_SYNC_SECRET
    )
    if (secret === process.env.GET_FORM_SYNC_SECRET) {
      const redisClient = await getRedisClient()
      console.log('999', redisClient)
      const applicationRepo = new ApplicationRepository()
      const applicantRepo = new ApplicantRepository(redisClient)
      const syncApplicantsFromExternalSource =
        new SyncApplicantsFromExternalSource(applicantRepo, applicationRepo)
      await syncApplicantsFromExternalSource.execute()
      console.log('999', syncApplicantsFromExternalSource)
      const resultRepo = new ResultRepository()
      const competitorRepo = new CompetitorRepository(redisClient)
      const syncCompetitionsFromExternalSource =
        new SyncCompetitorsFromExternalSource(competitorRepo, resultRepo)
      await syncCompetitionsFromExternalSource.execute()

      console.log(
        '999syncCompetitionsFromExternalSource ',
        syncCompetitionsFromExternalSource
      )
      return NextResponse.json({ message: 'OK' })
    } else {
      return NextResponse.json({ error: 'Invalid Secret' }, { status: 500 })
    }
  } catch (error) {
    return NextResponse.json({ error }, { status: 500 })
  }
}
