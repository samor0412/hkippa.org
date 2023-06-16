import { NextResponse } from 'next/server'

export async function POST(request: Request) {
    const body = await request.json()
    return NextResponse.json({ 
        refId: 'jfd8vdsjar',
        applicationName: body.application,
        date: new Date().getDate(),
        status: 'Success'
     })
}