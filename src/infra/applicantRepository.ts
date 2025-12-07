import { ApplicantRepository as ApplicantRepositoryInterface } from '@/domain/interfaces/repositories/applicant'
import { Applicant as ApplicantModel } from '@/domain/model/Applicant'
import { Application as ApplicationModel } from '@/domain/model/Application'
import { RedisClientType } from 'redis'
import dayjs from 'dayjs'
import customParseFormat from 'dayjs/plugin/customParseFormat'
import { jotformAxiosInstance } from './jotform'

dayjs.extend(customParseFormat)

const FORM_REDIS_KEY = 'strapi'
const APPLICANT_REDIS_KEY = `${FORM_REDIS_KEY}:applicants`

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
  venue: string
}

interface JotformRow {
  form_id: string
  answers: Record<string, { text?: string; answer?: any }>
}

export class ApplicantRepository implements ApplicantRepositoryInterface {
  constructor(private redisClient: RedisClientType) {}

  async getAll(
    participantNameEn: string,
    birthDate: Date,
    application: ApplicationModel
  ): Promise<ApplicantModel[]> {
    const { formId } = application
    const cachedApplicants = await this.redisClient.hGet(
      APPLICANT_REDIS_KEY,
      application.formId
    )
    console.log('cached applicants from redis: ', !!cachedApplicants)

    if (cachedApplicants) {
      const parsedCachedApplicants = JSON.parse(cachedApplicants) as Applicant[]
      console.log(
        'cached applicants from redis with length: ',
        parsedCachedApplicants.length
      )
      console.debug(
        'first parsedCachedApplicants:',
        parsedCachedApplicants?.[0]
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
              applicant.competitionTime,
              applicant.venue
            )
        )
    }
    return []
  }

  async syncFromExternalSource(application: ApplicationModel): Promise<void> {
    console.log('syncFromExternalSource: get submission from jotform', {
      formId: application.formId,
    })
    const form = await jotformAxiosInstance.get(
      `/form/${application.formId}/submissions?apiKey=${
        process.env.JOTFORM_API || ''
      }&limit=1000`
    )
    const applicants: Applicant[] = form.data.content
      .filter((content: any) => content.status !== 'DELETED')
      .map((jotformRow: any) =>
        this.transformJotformRowToApplicants(
          jotformRow,
          application.sheetColumnMap
        )
      )

    console.log(`save applicants with size ${applicants.length} to redis`)
    await this.redisClient.hSet(APPLICANT_REDIS_KEY, {
      [application.formId]: JSON.stringify(applicants),
    })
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

  private transformJotformRowToApplicants(
    data: JotformRow,
    columnMap: ApplicationModel['sheetColumnMap']
  ): Applicant | null {
    const { answers, form_id } = data
    const result = { formId: form_id } as Applicant

    // pass jotform value to key
    Object.entries(answers).forEach(([_, answer]) => {
      const key = answer?.text?.trim() || ''
      const value = answer?.answer

      if (!value) {
        return null
      } else if (columnMap[key]) {
        result[columnMap[key] as keyof Applicant] = value
      }
    })
    return result
  }
}
