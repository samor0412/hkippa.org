import { NextRequest, NextResponse } from 'next/server'
import { getRedisClient } from '../../repository/redis'
import { GetApplicants } from '@/domain/use_cases/get_applicants'
import { ApplicantRepository } from '@/infra/applicantRepository'
import dayjs from 'dayjs'
import { ApplicationRepository } from '@/infra/applicationRepository'

interface ApplicantDTO {
  competitorNumber: string
  participantNameEn: string
  participantNameZh: string
  birthDate: string
  competitionClass: string
  date: string
  reportTime: string
  competitionTime: string
}

export async function GET(
  request: NextRequest,
  { params: { formId } }: { params: { formId: string } }
) {
  const searchParams = await request.nextUrl.searchParams
  const participantNameEn = searchParams.get('participantNameEn')
  const birthDate = searchParams.get('birthDate')
  console.log('GET competition_applicants', {
    participantNameEn,
    birthDate,
    formId,
  })

  if (!participantNameEn || !birthDate) {
    return NextResponse.error()
  }

  const redisClient = await getRedisClient()
  const applicantRepository = new ApplicantRepository(redisClient)
  const applicationRepository = new ApplicationRepository()
  const getApplicant = new GetApplicants(
    applicantRepository,
    applicationRepository
  )
  const applicants = await getApplicant.execute(
    participantNameEn,
    new Date(birthDate),
    formId
  )

  const applicantsDTO: ApplicantDTO[] = applicants.map((app) => ({
    competitorNumber: app.competitorNumber,
    participantNameEn: app.participantNameEn,
    participantNameZh: app.participantNameZh,
    birthDate: dayjs(app.birthDate).format('YYYY-MM-DD'),
    competitionClass: app.competitionClass,
    date: dayjs(app.date).format('YYYY-MM-DD'),
    reportTime: app.reportTime,
    competitionTime: app.competitionTime,
  }))

  return NextResponse.json({
    applicants: applicantsDTO,
    status: 'Success',
  })
}
