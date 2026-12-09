import { afterEach, beforeEach, describe, it } from 'node:test'
import assert from 'node:assert/strict'
import { ApplicantRepository } from '@/domain/interfaces/repositories/applicant'
import { ApplicationRepository } from '@/domain/interfaces/repositories/application'
import { ResultRepository } from '@/domain/interfaces/repositories/result'
import { Application } from '@/domain/model/Application'
import { Result } from '@/domain/model/Result'
import { SyncApplicantsFromExternalSource } from '@/domain/use_cases/sync_applicants_from_external_source'
import { SyncCompetitorsFromExternalSource } from '@/domain/use_cases/sync_competitors_from_external_source'
import { CompetitorRepository } from '@/infra/competitorRepository'

describe('sequential external form sync use cases', () => {
  const originalSetTimeout = global.setTimeout
  let recordedDelays: number[] = []

  beforeEach(() => {
    recordedDelays = []
    global.setTimeout = ((
      fn: (...args: unknown[]) => void,
      ms?: number,
      ...args: unknown[]
    ) => {
      recordedDelays.push(ms ?? 0)
      fn(...args)
      return 0 as unknown as NodeJS.Timeout
    }) as typeof global.setTimeout
  })

  afterEach(() => {
    global.setTimeout = originalSetTimeout
  })

  it('SyncApplicantsFromExternalSource syncs sequentially with 500ms spacing', async () => {
    const items = [
      { formId: 'f1' },
      { formId: 'f2' },
      { formId: 'f3' },
    ] as unknown as Application[]
    let inFlight = 0
    let maxInFlight = 0
    const order: string[] = []

    const applicantRepo: ApplicantRepository = {
      getAll: async () => [],
      syncFromExternalSource: async (app) => {
        inFlight += 1
        maxInFlight = Math.max(maxInFlight, inFlight)
        await Promise.resolve()
        order.push(app.formId)
        inFlight -= 1
      },
    }
    const applicationRepo: ApplicationRepository = {
      getByFormId: async () => null,
      getByFormUid: async () => null,
      getAll: async () => items,
    }

    const useCase = new SyncApplicantsFromExternalSource(
      applicantRepo,
      applicationRepo
    )
    await useCase.execute()

    assert.equal(maxInFlight, 1)
    assert.deepEqual(order, ['f1', 'f2', 'f3'])
    assert.deepEqual(recordedDelays, [500, 500])

    recordedDelays = []
    const singleRepo: ApplicationRepository = {
      getByFormId: async () => null,
      getByFormUid: async () => null,
      getAll: async () => [items[0]],
    }
    await new SyncApplicantsFromExternalSource(
      applicantRepo,
      singleRepo
    ).execute()
    assert.deepEqual(recordedDelays, [])
  })

  it('SyncCompetitorsFromExternalSource syncs sequentially with 500ms spacing', async () => {
    const items = [
      { formId: 'r1' },
      { formId: 'r2' },
      { formId: 'r3' },
    ] as unknown as Result[]
    let inFlight = 0
    let maxInFlight = 0
    const order: string[] = []

    const competitorRepo = {
      getByNameAndDOB: async () => [],
      syncFromExternalSource: async (res: Result) => {
        inFlight += 1
        maxInFlight = Math.max(maxInFlight, inFlight)
        await Promise.resolve()
        order.push(res.formId)
        inFlight -= 1
      },
    } as unknown as CompetitorRepository
    const resultRepo: ResultRepository = {
      getByFormId: async () => null,
      getByUid: async () => null,
      getAll: async () => items,
    }

    const useCase = new SyncCompetitorsFromExternalSource(
      competitorRepo,
      resultRepo
    )
    await useCase.execute()

    assert.equal(maxInFlight, 1)
    assert.deepEqual(order, ['r1', 'r2', 'r3'])
    assert.deepEqual(recordedDelays, [500, 500])

    recordedDelays = []
    const singleRepo: ResultRepository = {
      getByFormId: async () => null,
      getByUid: async () => null,
      getAll: async () => [items[0]],
    }
    await new SyncCompetitorsFromExternalSource(
      competitorRepo,
      singleRepo
    ).execute()
    assert.deepEqual(recordedDelays, [])
  })
})
