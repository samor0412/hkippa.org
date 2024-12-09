'use client'
import { Submission } from '@/app/api/types/form'
import { Application } from '@/domain/model/Application'
import axios from 'axios'
import dayjs from 'dayjs'
import Image from 'next/image'
import { useCallback, useState } from 'react'
import { useForm } from 'react-hook-form'
import { Result } from './result'
import { Form } from './form'
import { BlocksRenderer } from '@strapi/blocks-react-renderer'

interface Props {
  application: ReturnType<Application['toJSON']>
}

export const ClientContainer = ({ application }: Props) => {
  const [submissions, setSubmissions] = useState<Submission[] | null>(null)
  const [isError, setIsError] = useState(false)

  const useFormReturn = useForm<{
    participantNameEn: string
    birthDate: Date
  }>()
  const { reset, handleSubmit } = useFormReturn

  const onSubmit = handleSubmit(async (data) => {
    try {
      const res = await axios({
        method: 'get',
        url: `/api/competition_applicants/${application.formId}`,
        params: {
          ...data,
          birthDate: dayjs(data.birthDate).format('YYYY-MM-DD'),
        },
        timeout: 5000,
      })

      const result = await res.data

      if (!result.applicants) {
        throw 'Something went wrong'
      }
      setSubmissions(result.applicants)
    } catch (e) {
      setIsError(true)
    }
  })

  const clear = useCallback(() => {
    setSubmissions(null)
    reset()
    setIsError(false)
  }, [setSubmissions, reset])

  if (isError) {
    return (
      <div className="mx-auto w-4/5 h-full flex flex-col justify-center text-center">
        <h1 className="my-8">Something went wrong. Try it again later</h1>
        <button
          onClick={() => reset()}
          className="mx-auto my-3 px-1 py-2 w-40 bg-blue-200 border-blue-700 border-2 hover:opacity-40"
        >
          Back
        </button>
      </div>
    )
  }

  return (
    <>
      <Image
        className="self-center"
        src="/logo.png"
        alt="HKIPPA"
        width={140}
        height={20}
        priority
      />
      <h6 className="text-sm">
        <b>香港國際鋼琴教學法協會 (HKIPPA) 主辦</b>
      </h6>
      <h1 className="my-6 whitespace-pre-line">
        {application.competition.nameZh}
        <br />
        {application.competition.nameEn}
      </h1>
      {application.description && (
        <BlocksRenderer content={application.description} />
      )}
      {!submissions ? (
        <Form useFormReturn={useFormReturn} onSubmit={onSubmit} />
      ) : (
        <Result
          submissions={submissions}
          rowNameMap={application.attributeDisplayNameMap}
          goBack={clear}
        />
      )}
    </>
  )
}
