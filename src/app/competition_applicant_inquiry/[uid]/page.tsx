import React from 'react'
import { ClientContainer } from './clientContainer'
import { Competition } from '@/domain/model/Competition'
import { Application } from '@/domain/model/Application'

interface Props {
  params: { uid: string }
}
const isServer = typeof window === 'undefined'
async function getApplication(uid: string) {
  const res = await fetch(
    `${
      isServer ? process.env.STRAPI_URL : process.env.STRAPI_WEB_URL
    }/competition-applications?populate=*` || '',
    {
      headers: {
        Authorization: `bearer ${process.env.STRAPI_ACCESS_TOKEN}`,
      },
      next: { tags: ['strapi'] },
    }
  )

  const resData = await res.json()
  const result = resData.data

  if (result) {
    const targetApplicant = result.find(
      ({ attributes }: { attributes: any }) => attributes.uid === uid
    )?.attributes
    const competition = new Competition(
      targetApplicant.competition.data.attributes.name,
      targetApplicant.competition.data.attributes.nameZh,
      targetApplicant.competition.data.attributes.nameEn
    )
    const { formId, sheetColumnMap, attributeDisplayNameMap, description } =
      targetApplicant
    return new Application(
      uid,
      competition,
      formId,
      sheetColumnMap,
      attributeDisplayNameMap,
      description
    ).toJSON()
  }
}

export default async function Home(props: Props) {
  const application = await getApplication(props.params.uid)

  return (
    <div className="mx-auto w-4/5 h-full flex flex-col justify-center text-center">
      {application && <ClientContainer application={application} />}
    </div>
  )
}
