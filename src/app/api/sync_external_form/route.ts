import { NextRequest, NextResponse } from 'next/server'
import { SyncApplicantsFromExternalSource } from '@/domain/use_cases/sync_applicants_from_external_source'
import { SyncCompetitorsFromExternalSource } from '@/domain/use_cases/sync_competitors_from_external_source'
import { ApplicationRepository } from '@/infra/applicationRepository'
import { ApplicantRepository } from '@/infra/applicantRepository'
import { getRedisClient } from '../repository/redis'
import { CompetitionRepository } from '@/infra/competitionRepository'
import { CompetitorRepository } from '@/infra/competitorRepository'

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const secret = searchParams.get('secret')

  try {
    if (secret === process.env.GET_FORM_SYNC_SECRET) {
      const redisClient = await getRedisClient()
      const applicationRepo = new ApplicationRepository()
      const applicantRepo = new ApplicantRepository(redisClient)
      const syncApplicantsFromExternalSource =
        new SyncApplicantsFromExternalSource(applicantRepo, applicationRepo)
      await syncApplicantsFromExternalSource.execute()

      const competitionRepo = new CompetitionRepository()
      const competitorRepo = new CompetitorRepository(redisClient)
      const syncCompetitionsFromExternalSource =
        new SyncCompetitorsFromExternalSource(competitorRepo, competitionRepo)
      await syncCompetitionsFromExternalSource.execute()

      return NextResponse.json({ message: 'OK' })
    } else {
      return NextResponse.json({ error: 'Invalid Secret' }, { status: 500 })
    }
  } catch (error) {
    return NextResponse.json({ error }, { status: 500 })
  }
}
