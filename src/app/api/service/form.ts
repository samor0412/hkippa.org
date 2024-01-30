import dayjs from 'dayjs'
import {
  COMPETITION_RESULT_FORM_IDS,
  COMPETITION_RESULT_FORMS,
  SUBMISSION_FORM_IDS,
  SUBMISSION_FORMS,
} from '../constants'
import { FormRepository } from '../repository/form'
import { JotformService } from './jotform'

interface GetSubmitionProps {
  participantNameEn: string
  birthDate: string
}

export class FormService {
  jotformService: JotformService

  constructor({ jotformService }: { jotformService: JotformService }) {
    this.jotformService = jotformService
  }

  async getSubmitions({ participantNameEn, birthDate }: GetSubmitionProps) {
    const formRepository = new FormRepository({
      jotformService: this.jotformService,
    })

    console.log('getSubmitions: get submission from repo with', {
      participantNameEn,
      birthDate,
    })
    const submissions =
      await formRepository.getSubmissionsByFormIds(SUBMISSION_FORM_IDS)

    console.log('getSubmitions: filtering submission')
    return submissions.filter(
      (submission) =>
        this.getIsMatchName(submission.participantNameEn, participantNameEn) &&
        dayjs(submission.birthDate).isSame(dayjs(birthDate), 'day')
    )
  }

  async getCompetitionResult({
    participantNameEn,
    birthDate,
  }: GetSubmitionProps) {
    const formRepository = new FormRepository({
      jotformService: this.jotformService,
    })

    console.log('getCompetitionResult: get submission from repo with', {
      participantNameEn,
      birthDate,
    })
    const competitionResults =
      await formRepository.getCompetitionResultsByFormIds(
        COMPETITION_RESULT_FORM_IDS
      )

    console.log(
      'getCompetitionResult: filtering submission',
      competitionResults
    )
    return competitionResults.filter(
      (competitionResult) =>
        this.getIsMatchName(
          competitionResult.participantNameEn,
          participantNameEn
        ) && dayjs(competitionResult.birthDate).isSame(dayjs(birthDate), 'day')
    )
  }

  async syncForm() {
    const formRepository = new FormRepository({
      jotformService: this.jotformService,
    })

    const submissionPromises = []
    const competitionPromises = []
    for (const form of SUBMISSION_FORMS) {
      submissionPromises.push(
        this.jotformService
          .getSubmissionsByFormId(form.id)
          .then((submissions) =>
            submissions.map((submission) => ({
              ...submission,
              competitionName: form.name,
            }))
          )
      )
    }
    for (const form of COMPETITION_RESULT_FORMS) {
      competitionPromises.push(
        this.jotformService
          .getCompetitionResultsByFormId(form.id)
          .then((competitionResults) =>
            competitionResults.map((competitionResult) => ({
              ...competitionResult,
              competitionName: form.name,
            }))
          )
      )
    }

    const submissions = (await Promise.all(submissionPromises)).flat()
    const competitionResults = (await Promise.all(competitionPromises)).flat()

    Promise.all([
      formRepository.saveSubmissions(submissions),
      formRepository.saveCompetitionResults(competitionResults),
    ])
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
