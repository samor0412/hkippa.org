'use client'
import { Submission } from '@/app/api/types/form'
import axios from 'axios'
import dayjs from 'dayjs'
import Image from 'next/image'
import { useCallback, useState } from 'react'
import { useForm } from 'react-hook-form'
import { Result } from './result'
import { Form } from './form'
import { Result as ResultModel } from '@/domain/model/Result'

interface Props {
  result: ReturnType<ResultModel['toJSON']>
}

export const ClientContainer = ({ result }: Props) => {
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
        url: `/api/competition_competitors/${result.uid}`,
        params: {
          ...data,
          birthDate: dayjs(data.birthDate).format('YYYY-MM-DD'),
        },
        timeout: 5000,
      })

      const resData = await res.data

      if (!resData.competitors) {
        throw 'Something went wrong'
      }
      setSubmissions(resData.competitors)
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
        {result.competition.nameZh}
        <br />
        {result.competition.nameEn}
      </h1>
      {!submissions && (
        <>
          <h3 className="-mt-6">請輸入資料查閱錄影比賽賽果</h3>
          <h3>Please input details to inquire video competition result</h3>
        </>
      )}
      {!submissions ? (
        <Form useFormReturn={useFormReturn} onSubmit={onSubmit} />
      ) : (
        <Result
          submissions={submissions}
          rowNameMap={result.attributeDisplayNameMap}
          goBack={clear}
        />
      )}
    </>
  )
}
