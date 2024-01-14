import { JotformService } from '@/app/api/service/jotform'
import { NextResponse } from 'next/server'
import { FormService } from '../service/form'

const jotformService = new JotformService({ apiKey: process.env.JOTFORM_API || '' })
const formService = new FormService({ jotformService });

export async function POST(request: Request) {
    const { participantNameEn, birthDate } = await request.json();
    console.log('POST competition_result', { participantNameEn, birthDate });
    const submissions = await formService.getCompetitionResult({ participantNameEn, birthDate })

    return NextResponse.json({
        submissions,
        status: 'Success'
    })
}