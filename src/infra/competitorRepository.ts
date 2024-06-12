import { CompetitorRepository as CompetitorRepositoryInterface } from '@/domain/interfaces/repositories/competitor'
import { Competitor as CompetitorModel } from '@/domain/model/Competitor'
import { Result as ResultModel } from '@/domain/model/Result'
import { RedisClientType } from 'redis'
import dayjs from 'dayjs'
import { jotformAxiosInstance } from './jotform'

const FORM_REDIS_KEY = 'strapi'
const COMPETITOR_REDIS_KEY = `${FORM_REDIS_KEY}:competitor`
const COMPETITOR_NON_EXTRA_INFO = new Set([
  'formId',
  'competitorNumber',
  'participantNameEn',
  'participantNameZh',
  'birthDate',
  'competitionClass',
  'mailAddress',
  'classCode',
  'award',
  'mark',
  'comment',
  'markSheetLink',
  'phoneNumber',
])

interface Competitor {
  formId: string
  competitorNumber: string
  participantNameEn: string
  participantNameZh: string
  birthDate: string
  competitionClass: string
  mailAddress: string
  classCode: string
  award: string
  mark: string
  comment: string
  markSheetLink: string
  phoneNumber: string
  extraInfo: Record<string, any>
}

interface JotformRow {
  form_id: string
  answers: Record<string, { text?: string; answer?: any }>
}

export class CompetitorRepository implements CompetitorRepositoryInterface {
  constructor(private redisClient: RedisClientType) {}

  async getByNameAndDOB(
    participantNameEn: string,
    birthDate: Date,
    result: ResultModel
  ): Promise<CompetitorModel[]> {
    const { formId } = result
    const cacheCompetitors = await this.redisClient.hGet(
      COMPETITOR_REDIS_KEY,
      result.formId
    )
    console.log('cached competitors from redis: ', !!cacheCompetitors)

    if (cacheCompetitors) {
      const parsedCachedApplicants = JSON.parse(
        cacheCompetitors
      ) as Competitor[]
      console.log(
        'cached competitors from redis with length: ',
        parsedCachedApplicants.length
      )

      if (parsedCachedApplicants.length > 0) {
        console.log(
          `DEBUG: parsedCachedApplicants index 0: ${JSON.stringify(
            parsedCachedApplicants[0]
          )}`
        )
      }
      return parsedCachedApplicants
        .filter(
          (competitor) =>
            this.getIsMatchName(
              competitor.participantNameEn,
              participantNameEn
            ) &&
            dayjs(competitor.birthDate).isSame(dayjs(birthDate), 'day') &&
            competitor.formId === formId
        )
        .map(
          (competitor) =>
            new CompetitorModel(
              result,
              competitor.competitorNumber,
              competitor.participantNameEn,
              competitor.participantNameZh,
              new Date(competitor.birthDate),
              competitor.mailAddress,
              competitor.classCode,
              competitor.competitionClass,
              competitor.award,
              competitor.mark,
              competitor.comment,
              competitor.markSheetLink,
              competitor.phoneNumber,
              competitor.extraInfo
            )
        )
    }
    return []
  }

  async syncFromExternalSource(result: ResultModel): Promise<void> {
    const form = await jotformAxiosInstance.get(
      `/form/${result.formId}/submissions?apiKey=${
        process.env.JOTFORM_API || ''
      }&limit=1000`
    )
    const competitors: Competitor[] = form.data.content
      .filter((content: any) => content.status !== 'DELETED')
      .map((jotformRow: any) =>
        this.transformJotformRowToApplicants(jotformRow, result.sheetColumnMap)
      )

    console.log(`save competitors with size ${competitors.length} to redis`)

    if (competitors.length > 0) {
      console.log(
        `DEBUG: save competitors index 0: ${JSON.stringify(competitors[0])}`
      )
    }

    await this.redisClient.hSet(COMPETITOR_REDIS_KEY, {
      [result.formId]: JSON.stringify(competitors),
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
    columnMap: ResultModel['sheetColumnMap']
  ): Competitor | null {
    const { answers, form_id } = data
    const result = { formId: form_id, extraInfo: {} } as Competitor

    // pass jotform value to key
    Object.entries(answers).forEach(([_, answer]) => {
      const key = answer?.text?.trim() || ''
      const value = answer?.answer

      if (!value) {
        return null
      } else if (columnMap[key] === 'date') {
        result[columnMap[key] as keyof Competitor] = dayjs(value).format(
          'MMM D, YYYY'
        ) as any
      } else if (columnMap[key]) {
        if (COMPETITOR_NON_EXTRA_INFO.has(columnMap[key])) {
          result[columnMap[key] as keyof Competitor] = value
        } else {
          result.extraInfo[columnMap[key]] = value
        }
      }
    })
    return result
  }
}
