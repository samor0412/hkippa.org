'use client'
import React, { ReactElement, useCallback, useState } from 'react'
import Image from 'next/image'
import { Submission } from '../api/types/form'
import ReactDateInputs from 'react-date-inputs'
import dayjs from 'dayjs'
import axios from 'axios'

interface FormValues {
  participantNameEn: string
  birthDate?: Date
}

const TABLE_ITEM: Record<
  string,
  {
    fieldType: 'text' | 'link'
    fieldName: string
    remark?: string | ReactElement
    remarkWhen?: (value: any) => boolean
  }
> = {
  competitorNumber: {
    fieldType: 'text',
    fieldName: '參賽編號\nCompetitor Number',
  },
  participantNameEn: { fieldType: 'text', fieldName: '英文姓名\nEnglish Name' },
  participantNameZh: { fieldType: 'text', fieldName: '中文姓名\nChinese Name' },
  mailAddress: {
    fieldType: 'text',
    fieldName: '郵寄地址\nMailing Address',
    remark:
      'Please note that we will send the certificate and award (if there is) to this mailing address.  Please contact HKIPPA  (WhatsApp: 55432575) immidiately if your address is incorrect.\n請注意： 證書及獎項 (如有) 將會郵寄到這個地址; 如果地址不正確, 請立即跟HKIPPA (WhatsApp:55432575) 聯絡!',
  },
  classCode: { fieldType: 'text', fieldName: '組別編號\nClass Code' },
  competitionClass: { fieldType: 'text', fieldName: '組別名稱\nClass Name' },
  award: {
    fieldType: 'text',
    fieldName: '獎項\nAward',
    remark: (
      <div>
        如選擇用順豐站/智能櫃收件（包郵），請按
        <a href="https://form.jotform.com/240221027945045" target="_blank">
          此處
        </a>
        。<br />
        If you wish to pick up via SF Service Centre or SF Locker (paid by
        sender), please click{' '}
        <a href="https://form.jotform.com/240221027945045" target="_blank">
          here
        </a>
        .
      </div>
    ),
    remarkWhen: (value) =>
      ['1st Prize', '2nd Prize', '3rd Prize'].some((prize) => prize === value),
  },
  mark: { fieldType: 'text', fieldName: '分數\nMark' },
  comment: { fieldType: 'text', fieldName: '評語\nComment' },
  phone: {
    fieldType: 'text',
    fieldName: '電話\nTelephone Number',
    remark:
      'Please contact HKIPPA  (WhatsApp: 55432575) immidiately if your address is incorrect.\n如果電話不正確, 請立即跟HKIPPA (WhatsApp:55432575) 聯絡!',
  },
  markSheetLink: {
    fieldType: 'link',
    fieldName: '下載分紙\nDownload Mark Sheet',
  },
}

export default function Home() {
  const [formValues, setFormValues] = useState<FormValues>({
    participantNameEn: '',
  })
  const [submissions, setSubmissions] = useState<Submission[] | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [isError, setIsError] = useState(false)
  const isFilled = formValues.participantNameEn && formValues.birthDate
  const onSubmit = useCallback(async () => {
    if (isLoading) {
      return false
    }
    try {
      setIsLoading(true)
      const res = await axios({
        method: 'post',
        url: '/api/competition_result',
        data: {
          ...formValues,
          birthDate: dayjs(formValues.birthDate).format('YYYY-MM-DD'),
        },
        timeout: 5000,
      })

      const result = await res.data

      if (!result.submissions) {
        throw 'Something went wrong'
      }

      setFormValues({ participantNameEn: '' })
      setSubmissions(result.submissions)
    } catch (e) {
      setIsError(true)
    } finally {
      setIsLoading(false)
    }
  }, [formValues, isLoading])

  const clear = useCallback(() => {
    setSubmissions(null)
    setIsError(false)
  }, [setSubmissions])

  if (isError) {
    return (
      <div className="mx-auto w-4/5 h-full flex flex-col justify-center text-center">
        <h1 className="my-8">Something went wrong. Try it again later</h1>
        <button
          onClick={clear}
          className="mx-auto my-3 px-1 py-2 w-40 bg-blue-200 border-blue-700 border-2 hover:opacity-40"
        >
          Back
        </button>
      </div>
    )
  }

  return (
    <div className="mx-auto w-4/5 h-full flex flex-col justify-center text-center">
      {!submissions ? (
        <>
          <div className="my-8 flex flex-col justify-between gap-5">
            <div className="flex flex-col">
              <label>
                參加者英文全名
                <br />
                Full name of participant in English
              </label>
              <input
                type="text"
                name="participantNameEn"
                value={formValues.participantNameEn}
                onChange={(e) =>
                  setFormValues((curr) => ({
                    ...curr,
                    participantNameEn: e.target.value,
                  }))
                }
              />
            </div>
            <div className="flex flex-col [&_input]:w-1/3">
              <label>
                出生日期
                <br />
                Date of Birth
              </label>
              <ReactDateInputs
                value={formValues.birthDate}
                onChange={(birthDate) => {
                  if (birthDate) {
                    setFormValues((curr) => ({
                      ...curr,
                      birthDate,
                    }))
                  }
                }}
              />
            </div>
          </div>
          {isFilled && (
            <button
              onClick={onSubmit}
              className="mx-auto my-3 px-1 py-2 w-40 bg-blue-200 border-blue-700 border-2 hover:opacity-40 flex justify-center"
            >
              {isLoading ? (
                <Image
                  src="/loading.gif"
                  width="18"
                  height="18"
                  alt="loading"
                />
              ) : (
                'Submit'
              )}
            </button>
          )}
        </>
      ) : (
        <>
          <div className="flex flex-col gap-14 my-8">
            {submissions?.map((submission, index) => (
              <div key={index}>
                <h1 className="my-4">{submission.competitionName}</h1>
                <table
                  key={index}
                  className="border-collapse border border-slate-500 w-full"
                >
                  {Object.entries(TABLE_ITEM).map(
                    ([
                      fieldKey,
                      { fieldName, remark, fieldType, remarkWhen },
                    ]) =>
                      TABLE_ITEM[fieldKey] && (
                        <tr key={fieldKey}>
                          <td className="border border-slate-700 whitespace-pre-line">
                            {fieldName}
                          </td>
                          <td className="border border-slate-700 whitespace-pre-line p-3 align-middle">
                            {(() => {
                              switch (fieldType) {
                                case 'link':
                                  return (
                                    <a
                                      target="_blank"
                                      href={
                                        submission?.[
                                          fieldKey as keyof Submission
                                        ]
                                      }
                                    >
                                      Download
                                    </a>
                                  )
                                case 'text':
                                default:
                                  return submission?.[
                                    fieldKey as keyof Submission
                                  ]
                              }
                            })()}
                            {remark &&
                              (!remarkWhen ||
                                remarkWhen(
                                  submission?.[fieldKey as keyof Submission]
                                )) && (
                                <>
                                  <br />
                                  <br />
                                  <b className="text-sm">{remark}</b>
                                </>
                              )}
                          </td>
                        </tr>
                      )
                  )}
                </table>
              </div>
            ))}
          </div>
          {submissions?.length === 0 && <h3> No result is found.</h3>}
          <button
            onClick={clear}
            className="mx-auto my-5 px-1 py-2 w-40 bg-blue-200 border-blue-700 border-2 hover:opacity-40"
          >
            Back
          </button>
        </>
      )}
    </div>
  )
}
