"use client"
import React, { useCallback, useState } from 'react'
import { Submission } from '../api/types/form'

export default function Home() {
    const [formValues, setFormValues] = useState({ participantName: '', birthDate: '' })
    const [submissions, setSubmissions] = useState<Submission[] | null>(null)
    const isFilled = formValues.participantName && formValues.birthDate;
    const onSubmit = useCallback(async () => {
        const res = await fetch('/api/application_inquiry', {
            method: 'POST',
            body: JSON.stringify(formValues),
        })
        const result = await res.json()
        setFormValues({ participantName: '', birthDate: '' })
        setSubmissions(result.submissions);
    }, [formValues])
    const clear = useCallback(() => {
        setSubmissions(null)
    }, [setSubmissions])

    return (
        <div className='mx-auto w-4/5 h-full flex flex-col justify-center text-center'>
            {!submissions ? (
                <>
                    <h1 className='my-8'>Your Application</h1>
                    <div className='flex flex-col justify-between gap-5'>
                        <div className='flex flex-col'>
                            <label>Name</label>
                            <input type="text" name="participantName" onChange={e => setFormValues((curr) => ({ ...curr, participantName: e.target.value }))} />
                        </div>
                        <div className='flex flex-col'>
                            <label>Birth Date</label>
                            <input type="date" name="birthDate" onChange={e => setFormValues((curr) => ({ ...curr, birthDate: e.target.value }))} />
                        </div>
                    </div>
                    {isFilled && <button onClick={onSubmit} className='mx-auto my-3 px-1 py-2 w-40 bg-blue-200 border-blue-700 border-2 hover:opacity-40'>Submit</button>}
                </>
            ) : (
                <>
                    <h1 className='my-8'>Application submissions</h1>
                    {submissions.map(({competitionName ,time}, index) => (
                        <table key={index} className='border-collapse border border-slate-500'>
                            <tr>
                                <td className='border border-slate-700'>Competition Class Selection:</td>
                                <td className='border border-slate-700'>{competitionName}</td>
                            </tr>
                            <tr>
                                <td className='border border-slate-700'>Time:</td>
                                <td className='border border-slate-700'>{time ?? 'Assigning'}</td>
                            </tr>
                        </table>
                    ))}
                    <button onClick={clear} className='mx-auto my-3 px-1 py-2 w-40 bg-blue-200 border-blue-700 border-2 hover:opacity-40'>Back</button>
                </>

            )}
        </div>
    )
}
