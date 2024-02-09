import { CompetitorRepository as CompetitorRepositoryInterface } from '@/domain/interfaces/repositories/competitor'
import { Competitor as CompetitorModel } from '@/domain/model/Competitor'
import { Competition as CompetitionModel } from '@/domain/model/Competition'
import { RedisClientType } from 'redis'
import dayjs from 'dayjs'
import { jotformAxiosInstance } from './jotform'

const FORM_REDIS_KEY = 'strapi'
const COMPETITOR_REDIS_KEY = `${FORM_REDIS_KEY}:competitor`

interface Competitor {
  formId: string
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

interface JotformRow {
  form_id: string
  answers: Record<string, { text?: string; answer?: any }>
}

export class CompetitorRepository implements CompetitorRepositoryInterface {
  constructor(private redisClient: RedisClientType) {}

  async getByNameAndDOB(
    participantNameEn: string,
    birthDate: Date,
    competition: CompetitionModel
  ): Promise<CompetitorModel[]> {
    const { formId } = competition
    const cacheCompetitors = await this.redisClient.hGet(
      COMPETITOR_REDIS_KEY,
      competition.formId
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
              competition,
              competitor.competitorNumber,
              competitor.participantNameEn,
              competitor.participantNameZh,
              new Date(competitor.birthDate),
              competitor.className,
              competitor.mailAddress,
              competitor.classCode,
              competitor.award,
              competitor.mark,
              competitor.comment,
              competitor.markSheetLink,
              competitor.phoneNumber
            )
        )
    }
    return []
  }

  async syncFromExternalSource(competition: CompetitionModel): Promise<void> {
    const form = await jotformAxiosInstance.get(
      `/form/${competition.formId}/submissions?apiKey=${
        process.env.JOTFORM_API || ''
      }&limit=1000`
    )
    const competitors: Competitor[] = form.data.content
      .filter((content: any) => content.status !== 'DELETED')
      .map((jotformRow: any) =>
        this.transformJotformRowToApplicants(
          jotformRow,
          competition.sheetColumnMap
        )
      )

    console.log(`save competitors with size ${competitors.length} to redis`)
    await this.redisClient.hSet(COMPETITOR_REDIS_KEY, {
      [competition.formId]: JSON.stringify(competitors),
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
    columnMap: CompetitionModel['sheetColumnMap']
  ): Competitor | null {
    const { answers, form_id } = data
    const result = { formId: form_id } as Competitor

    // pass jotform value to key
    Object.entries(answers).forEach(([_, answer]) => {
      const key = answer?.text?.trim() || ''
      const value = answer?.answer

      if (!value) {
        return null
      } else if (columnMap[key] === 'date') {
        result[columnMap[key] as keyof Competitor] =
          dayjs(value).format('MMM D, YYYY')
      } else if (columnMap[key]) {
        result[columnMap[key] as keyof Competitor] = value
      }
    })
    return result
  }
}
