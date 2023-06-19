import { JotformService } from '@/app/api/service/jotform'
import { NextResponse } from 'next/server'
import { FormService } from '../service/form'

const jotformService = new JotformService({ apiKey: process.env.JOTFORM_API || '' })
const formService = new FormService({ jotformService });

export async function POST(request: Request) {
    const { participantName, birthDate } = await request.json();
    console.log('POST application_inquiry', { participantName, birthDate });
    const submissions = await formService.getSubmitions({ participantName, birthDate })

    return NextResponse.json({
        submissions,
        status: 'Success'
    })
}