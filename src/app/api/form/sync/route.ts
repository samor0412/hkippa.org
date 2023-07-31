import { NextRequest, NextResponse } from 'next/server'
import { JotformService } from '../../service/jotform';
import { FormService } from '../../service/form';

const jotformService = new JotformService({ apiKey: process.env.JOTFORM_API || '' })

export async function GET(request: NextRequest) {
    const { searchParams } = new URL(request.url)
    const secret = searchParams.get('secret')

    try {
        if (secret === process.env.GET_FORM_SYNC_SECRET) {
            const formService = new FormService({ jotformService });
            await formService.syncForm();
            return NextResponse.json({ message: 'OK' });
        } else {
            return NextResponse.json({ error: 'Invalid Secret' }, { status: 500 });
        }
    } catch (error) {
        return NextResponse.json({ error }, { status: 500 });
    }
}

export async function POST(request: NextRequest) {
    const { secret } = await request.json();

    try {
        if (secret === process.env.FORM_SYNC_SECRET) {
            const formService = new FormService({ jotformService });
            await formService.syncForm();
            return NextResponse.json({ message: 'OK' });
        } else {
            return NextResponse.json({ error: 'Invalid Secret' }, { status: 500 });
        }
    } catch (error) {
        return NextResponse.json({ error }, { status: 500 });
    }
}