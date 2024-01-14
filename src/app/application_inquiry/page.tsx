'use client'
import React, { useCallback, useState } from 'react'
import Image from 'next/image'
import { Submission } from '../api/types/form'
import ReactDateInputs from 'react-date-inputs';
import dayjs from 'dayjs';
import axios from 'axios';

interface FormValues {
    participantNameEn: string
    birthDate?: Date
}

const TABLE_ITEM: Record<string, string> = {
    'competitorNumber': '參賽編號\nCompetitor No.',
    'participantNameEn': '參加者英文全名\nFull name of participant in English ',
    'participantNameZh': '參加者中文全名\nFull name of participant in Chinese',
    'birthDate': '出生日期\nDate of Birth',
    'competitionClass': '比賽項目\nCompetition Class',
    'venue': '比賽場地\nVenue',
    'date': '比賽日期\nDate',
    'reportTime': '報到時間\nReporting Time',
    'competitionTime': '比賽時間\nCompetition Time'
}

export default function Home() {
    const [formValues, setFormValues] = useState<FormValues>({ participantNameEn: '', })
    const [submissions, setSubmissions] = useState<Submission[] | null>(null)
    const [isLoading, setIsLoading] = useState(false)
    const [isError, setIsError] = useState(false)
    const isFilled = formValues.participantNameEn && formValues.birthDate
    const onSubmit = useCallback(async () => {
        if (isLoading) {
            return false;
        }
        try {
            setIsLoading(true)
            const res = await axios({
                method: 'post', url: '/api/application_inquiry', data: {
                    ...formValues,
                    birthDate: dayjs(formValues.birthDate).format('YYYY-MM-DD')
                }, timeout: 5000
            })

            const result = await res.data

            if (!result.submissions) {
                throw 'Something went wrong'
            }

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
                            <label>參加者英文全名<br />Full name of participant in English</label>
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
                            <label>出生日期<br />Date of Birth</label>
                            <ReactDateInputs value={formValues.birthDate} onChange={(birthDate) => {
                                if (birthDate) {
                                    setFormValues((curr) => ({
                                        ...curr,
                                        birthDate,
                                    }))
                                }
                            }} />

                        </div>
                    </div>
                    {isFilled && (
                        <button
                            onClick={onSubmit}
                            className="mx-auto my-3 px-1 py-2 w-40 bg-blue-200 border-blue-700 border-2 hover:opacity-40 flex justify-center"
                        >
                            {isLoading ? (
                                <Image src="/loading.gif" width="18" height="18" alt="loading" />
                            ) : (
                                'Submit'
                            )}
                        </button>
                    )}
                </>
            ) : (
                <>
                    <div className='flex flex-col gap-14 my-8'>
                        {submissions?.map((submission, index) => (
                            <div key={index}>
                                <h1 className="my-4">{submission.competitionName}</h1>
                                <table
                                    key={index}
                                    className="border-collapse border border-slate-500 w-full"
                                >
                                    {Object.entries(TABLE_ITEM).map(([fieldKey, fieldName]) => TABLE_ITEM[fieldKey] && (
                                        <tr key={fieldKey}>
                                            <td className="border border-slate-700 whitespace-pre-line">
                                                {fieldName}
                                            </td>
                                            <td className="border border-slate-700 whitespace-pre-line">{submission?.[fieldKey as keyof Submission]}</td>
                                        </tr>
                                    ))}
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
