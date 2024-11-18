import { NextRequest, NextResponse } from 'next/server'
import { getRedisClient } from '../../repository/redis'
import { CompetitorRepository } from '@/infra/competitorRepository'
import { ResultRepository } from '@/infra/resultRepository'
import { GetCompetitors } from '@/domain/use_cases/get_competitors'
import { MOCK_COMPETITOR_DTO } from './mock'

interface CompetitorDTO {
  competitorNumber: string
  participantNameEn: string
  participantNameZh: string
  birthDate: string
  mailAddress: string
  classCode: string
  award: string
  mark: string
  comment: string
  markSheetLink: string
  phoneNumber: string
}

export async function GET(
  request: NextRequest,
  { params: { formId } }: { params: { formId: string } }
) {
  const searchParams = await request.nextUrl.searchParams
  const participantNameEn = searchParams.get('participantNameEn')
  const birthDate = searchParams.get('birthDate')
  console.log('GET competition_competitors', {
    participantNameEn,
    birthDate,
    formId,
  })

  if (!participantNameEn || !birthDate) {
    return NextResponse.error()
  }

  if (participantNameEn === 'test') {
    return NextResponse.json({
      competitors: [MOCK_COMPETITOR_DTO],
      status: 'Success',
    })
  }

  const redisClient = await getRedisClient()
  const competitorRepository = new CompetitorRepository(redisClient)
  const resultRepository = new ResultRepository()
  const getCompetitors = new GetCompetitors(
    competitorRepository,
    resultRepository
  )
  const cometitiors = await getCompetitors.execute(
    participantNameEn,
    new Date(birthDate),
    formId
  )

  const competitorsDTO: CompetitorDTO[] = cometitiors.map((competitor) =>
    competitor.toJSON()
  )

  return NextResponse.json({
    competitors: competitorsDTO,
    status: 'Success',
  })
}
