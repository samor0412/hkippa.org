import { ApplicantRepository as ApplicantRepositoryInterface } from '@/domain/interfaces/repositories/get_applicant'
import { Applicant as ApplicantModel } from '@/domain/model/Applicant'
import { RedisClientType } from 'redis'
import { Strapi } from './strapi'
import dayjs from 'dayjs'

const FORM_REDIS_KEY = 'strapi'
const APPLICANT_REDIS_KEY = `${FORM_REDIS_KEY}:all_applicants`
const APPLICANT_REDIS_FIELD = `applicants`

interface Applicant {
  formId: string
  competitorNumber: string
  participantNameEn: string
  participantNameZh: string
  birthDate: string
  competitionClass: string
  date: string
  reportTime: string
  competitionTime: string
}

export class ApplicantRepository implements ApplicantRepositoryInterface {
  constructor(
    private redisClient: RedisClientType,
    private strapi: Strapi = new Strapi()
  ) {}

  async getApplicants(
    participantNameEn: string,
    birthDate: Date,
    formId: string
  ): Promise<ApplicantModel[]> {
    const application = await this.strapi.getApplicationByFormId(formId)

    if (!application) {
      return []
    }

    const cachedApplicants = await this.redisClient.hGet(
      APPLICANT_REDIS_KEY,
      APPLICANT_REDIS_FIELD
    )
    console.log('cached applicants from redis: ', !!cachedApplicants)

    if (cachedApplicants) {
      const parsedCachedApplicants = JSON.parse(cachedApplicants) as Applicant[]
      console.log(
        'cached applicants from redis with length: ',
        parsedCachedApplicants.length
      )
      return parsedCachedApplicants
        .filter(
          (applicant) =>
            this.getIsMatchName(
              applicant.participantNameEn,
              participantNameEn
            ) &&
            dayjs(applicant.birthDate).isSame(dayjs(birthDate), 'day') &&
            applicant.formId === formId
        )
        .map(
          (applicant) =>
            new ApplicantModel(
              application,
              applicant.competitorNumber,
              applicant.participantNameEn,
              applicant.participantNameZh,
              new Date(applicant.birthDate),
              applicant.competitionClass,
              new Date(applicant.date),
              applicant.reportTime,
              applicant.competitionTime
            )
        )
    }
    return []
  }

  private trimName(value: string): string {
    return value
      .replace(/[-,]/g, ' ')
      .replace(/\s{2,}/g, ' ')
      .toLowerCase()
      .trim()
  }

  private getIsMatchName(
    target: string | null,
    source: string | null
  ): boolean {
    if (!target || !source) return false
    return this.trimName(target) === this.trimName(source)
  }
}
