import { NextRequest, NextResponse } from 'next/server'
import { getRedisClient } from '../../repository/redis'
import dayjs from 'dayjs'
import { CompetitorRepository } from '@/infra/competitorRepository'
import { CompetitionRepository } from '@/infra/competitionRepository'
import { GetCompetitors } from '@/domain/use_cases/get_competitors'

interface CompetitorDTO {
  competitorNumber: string
  participantNameEn: string
  participantNameZh: string
  birthDate: string
  className: string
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

  const redisClient = await getRedisClient()
  const competitorRepository = new CompetitorRepository(redisClient)
  const competitionRepository = new CompetitionRepository()
  const getCompetitors = new GetCompetitors(
    competitorRepository,
    competitionRepository
  )
  const cometitiors = await getCompetitors.execute(
    participantNameEn,
    new Date(birthDate),
    formId
  )

  const competitorsDTO: CompetitorDTO[] = cometitiors.map((competitor) => ({
    competition: competitor.competition,
    competitorNumber: competitor.competitorNumber,
    participantNameEn: competitor.participantNameEn,
    participantNameZh: competitor.participantNameZh,
    birthDate: dayjs(competitor.birthDate).format('YYYY-MM-DD'),
    className: competitor.className,
    mailAddress: competitor.mailAddress,
    classCode: competitor.classCode,
    award: competitor.award,
    mark: competitor.mark,
    comment: competitor.comment,
    markSheetLink: competitor.markSheetLink,
    phoneNumber: competitor.phoneNumber,
  }))

  return NextResponse.json({
    competitors: competitorsDTO,
    status: 'Success',
  })
}
