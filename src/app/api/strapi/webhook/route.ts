import { revalidateTag } from 'next/cache'
import { NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const secret = searchParams.get('secret')

  try {
    if (secret === process.env.FORM_SYNC_SECRET) {
      revalidateTag('strapi')
      return NextResponse.json({ message: 'OK' })
    } else {
      return NextResponse.json({ error: 'Invalid Secret' }, { status: 500 })
    }
  } catch (error) {
    return NextResponse.json({ error }, { status: 500 })
  }
}
