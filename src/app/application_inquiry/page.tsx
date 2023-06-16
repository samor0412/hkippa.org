"use client"
import Image from 'next/image'
import React, { useCallback, useMemo, useState } from 'react'

const APPLICATIONS = [
    {
        name: 'Competition A',
        value: 'Competition A'
    },
    {
        name: 'Competition B',
        value: 'Competition B'
    }

]

interface Result {
    refId: number
    applicationName: string
    date: string
    status: string
}

export default function Home() {
    const [formValues, setFormValues] = useState({ name: '', application: '' })
    const [result, setResult] = useState<Result | null>(null)
    const isFilled = formValues.name && formValues.application;
    const onSubmit = useCallback(async () => {
        const res = await fetch('/api/application_inquiry', {
            method: 'POST',
            body: JSON.stringify(formValues),
        })
        const result = await res.json()
        setFormValues({ name: '', application: '' })
        setResult(result);
    }, [formValues])
    const clear = useCallback(() => {
        setResult(null)
    }, [setResult])

    return (
        <div className='mx-auto w-4/5 h-full flex flex-col justify-center text-center'>
            {!result ? (
                <>
                    <h1 className='my-8'>Your Application</h1>
                    <div className='flex flex-col justify-between gap-5'>
                        <div className='flex flex-col'>
                            <label>Name</label>
                            <input type="text" name="name" onChange={e => setFormValues((curr) => ({ ...curr, name: e.target.value }))} />
                        </div>
                        <div className='flex flex-col'>
                            <label>Application Item</label>
                            <select onChange={e => setFormValues((curr) => ({ ...curr, application: e.target.value }))}>
                                <option value="" disabled selected hidden>Select your application item</option>
                                {APPLICATIONS.map(({ name, value }, key) => (
                                    <option key={key} value={value} >{name}</option>
                                ))}
                            </select>
                        </div>
                    </div>
                    {isFilled && <button onClick={onSubmit} className='mx-auto my-3 px-1 py-2 w-40 bg-blue-200 border-blue-700 border-2 hover:opacity-40'>Submit</button>}
                </>
            ) : (
                <>
                    <h1 className='my-8'>Application Result</h1>
                    <table className='border-collapse border border-slate-500'>
                        <tr>
                            <td className='border border-slate-700'>Ref Id:</td>
                            <td className='border border-slate-700'>{result.refId}</td>
                        </tr>
                        <tr>
                            <td className='border border-slate-700'>Application:</td>
                            <td className='border border-slate-700'>{result.applicationName}</td>
                        </tr>
                        <tr>
                            <td className='border border-slate-700'>Date:</td>
                            <td className='border border-slate-700'>{result.date}</td>
                        </tr>
                        <tr>
                            <td className='border border-slate-700'>Status:</td>
                            <td className='border border-slate-700'>{result.status}</td>
                        </tr>
                    </table>
                    <button onClick={clear} className='mx-auto my-3 px-1 py-2 w-40 bg-blue-200 border-blue-700 border-2 hover:opacity-40'>Back</button>
                </>

            )}
        </div>
    )
}
