import { NextRequest, NextResponse } from 'next/server'
import { getRedisClient } from '../../repository/redis'
import { GetApplicants } from '@/domain/use_cases/get_applicants'
import { ApplicantRepository } from '@/infra/applicantRepository'
import { ApplicationRepository } from '@/infra/applicationRepository'
import { MOCK_APPLICATION } from './mock'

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

  if (participantNameEn === 'test') {
    return NextResponse.json({
      applicants: [MOCK_APPLICATION.toJSON()],
      status: 'Success',
    })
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

  const applicantsDTO: ApplicantDTO[] = applicants.map((app) => app.toJSON())

  return NextResponse.json({
    applicants: applicantsDTO,
    status: 'Success',
  })
}
