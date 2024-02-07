import { JotformService } from '../service/jotform'
import { CompetitionResult, Submission } from '../types/form'
import _map from 'lodash/map'
import { getRedisClient } from './redis'

const FORM_REDIS_KEY = 'strapi'
const SUBMISSIONS_REDIS_KEY = `${FORM_REDIS_KEY}:all_applicants`
const SUBMISSIONS_REDIS_FIELD = `applicants`

const COMPETITION_RESULT_REDIS_KEY = `${FORM_REDIS_KEY}:all_competition_results`
const COMPETITION_RESULT_REDIS_FIELD = `results`

export class FormRepository {
  jotformService: JotformService
  constructor({ jotformService }: { jotformService: JotformService }) {
    this.jotformService = jotformService
  }

  async getSubmissionsByFormIds(formIds: string[]): Promise<Submission[]> {
    const redisClient = await getRedisClient()
    const cachedSubmission = await redisClient.hGet(
      SUBMISSIONS_REDIS_KEY,
      SUBMISSIONS_REDIS_FIELD
    )
    console.log('cachedSubmission from redis ', !!cachedSubmission)

    return cachedSubmission
      ? (JSON.parse(cachedSubmission) as Submission[]).filter(({ formId }) =>
          formIds.includes(formId)
        )
      : []
  }

  async saveSubmissions(submissions: Submission[]) {
    console.log(
      'saveSubmissions: ',
      _map(submissions, 'participantNameEn').filter(Boolean)
    )
    const redisClient = await getRedisClient()
    await redisClient.hSet(SUBMISSIONS_REDIS_KEY, {
      [SUBMISSIONS_REDIS_FIELD]: JSON.stringify(submissions),
    })
  }

  async getCompetitionResultsByFormIds(
    formIds: string[]
  ): Promise<CompetitionResult[]> {
    const redisClient = await getRedisClient()
    const cachedCompetitionResults = await redisClient.hGet(
      COMPETITION_RESULT_REDIS_KEY,
      COMPETITION_RESULT_REDIS_FIELD
    )
    console.log(
      'cachedCompetitionResults from redis ',
      !!cachedCompetitionResults
    )

    return cachedCompetitionResults
      ? (JSON.parse(cachedCompetitionResults) as CompetitionResult[]).filter(
          ({ formId }) => formIds.includes(formId)
        )
      : []
  }

  async saveCompetitionResults(competitionResults: CompetitionResult[]) {
    console.log(
      'saveCompetitionResults: ',
      _map(competitionResults, 'participantNameEn').filter(Boolean)
    )
    const redisClient = await getRedisClient()
    await redisClient.hSet(COMPETITION_RESULT_REDIS_KEY, {
      [COMPETITION_RESULT_REDIS_FIELD]: JSON.stringify(competitionResults),
    })
  }
}
