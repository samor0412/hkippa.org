'use client'
import React, { useCallback, useState } from 'react'
import Image from 'next/image'
import { Submission } from '../api/types/form'
import ReactDateInputs from 'react-date-inputs';
import dayjs from 'dayjs';

interface FormValues {
    participantName: string
    birthDate?: Date
}

export default function Home() {
    const [formValues, setFormValues] = useState<FormValues>({ participantName: '', })
    const [submissions, setSubmissions] = useState<Submission[] | null>(null)
    const [isLoading, setIsLoading] = useState(false)
    const [isError, setIsError] = useState(false)
    const isFilled = formValues.participantName && formValues.birthDate
    const onSubmit = useCallback(async () => {
        if (isLoading) {
            return false;
        }
        try {
            setIsLoading(true)
            const res = await fetch('/api/application_inquiry', {
                method: 'POST',
                body: JSON.stringify({
                    ...formValues,
                    birthDate: dayjs(formValues.birthDate).format('YYYY-MM-DD')
                }),
            })
            const result = await res.json()

            if (!result.submissions) {
                throw 'Something went wrong'
            }

            setFormValues({ participantName: '' })
            setSubmissions(result.submissions)
        } catch (e) {
            setIsError(true)
        } finally {
            setIsError(false)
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
                    <h1 className="my-8">Your Application</h1>
                    <div className="flex flex-col justify-between gap-5">
                        <div className="flex flex-col">
                            <label>Name</label>
                            <input
                                type="text"
                                name="participantName"
                                onChange={(e) =>
                                    setFormValues((curr) => ({
                                        ...curr,
                                        participantName: e.target.value,
                                    }))
                                }
                            />
                        </div>
                        <div className="flex flex-col [&_input]:w-1/3">
                            <label>Birth Date</label>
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
                    <h1 className="my-8">Application submissions</h1>
                    {submissions?.map(({ competitionName, date, reportTime, startTime, endTime, venue }, index) => (
                        <table
                            key={index}
                            className="border-collapse border border-slate-500"
                        >
                            <tr>
                                <td className="border border-slate-700">
                                    組別/Class:
                                </td>
                                <td className="border border-slate-700">{competitionName}</td>
                            </tr>
                            <tr>
                                <td className="border border-slate-700">日期/Date:</td>
                                <td className="border border-slate-700">
                                    {date ? dayjs(date?.datetime).format('YYYY-MM-DD') : 'Assigning'}
                                </td>
                            </tr>
                            <tr>
                                <td className="border border-slate-700">報到時間/Reporting time:</td>
                                <td className="border border-slate-700">
                                    {reportTime ? reportTime : 'Assigning'}
                                </td>
                            </tr>
                            <tr>
                                <td className="border border-slate-700">比賽開場時間/Start time:</td>
                                <td className="border border-slate-700">
                                    {startTime ? startTime : 'Assigning'}
                                </td>
                            </tr>
                            <tr>
                                <td className="border border-slate-700">完結時間/End time:</td>
                                <td className="border border-slate-700">
                                    {endTime ? endTime : 'Assigning'}
                                </td>
                            </tr>
                            <tr>
                                <td className="border border-slate-700">地點/Venue:</td>
                                <td className="border border-slate-700">
                                    {venue ? venue : 'Assigning'}
                                </td>
                            </tr>
                        </table>
                    ))}
                    {submissions?.length === 0 && <h3> No result is found.</h3>}
                    <button
                        onClick={clear}
                        className="mx-auto my-3 px-1 py-2 w-40 bg-blue-200 border-blue-700 border-2 hover:opacity-40"
                    >
                        Back
                    </button>
                </>
            )}
        </div>
    )
}
