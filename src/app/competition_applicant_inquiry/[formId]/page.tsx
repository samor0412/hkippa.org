import React from 'react'
import { ClientContainer } from './clientContainer'
import { Competition } from '@/domain/model/Competition'
import { Application } from '@/domain/model/Application'

interface Props {
  params: { formId: string }
}
const isServer = typeof window === 'undefined'
async function getApplication(formId: string) {
  const res = await fetch(
    `${
      isServer ? process.env.STRAPI_URL : process.env.STRAPI_WEB_URL
    }/competition-applications?populate=*` || '',
    {
      headers: {
        Authorization: `bearer ${process.env.STRAPI_ACCESS_TOKEN}`,
      },
      next: { revalidate: 60 },
    }
  )

  const resData = await res.json()
  const result = resData.data

  if (result) {
    const targetApplicant = result.find(
      ({ attributes }: { attributes: any }) => attributes.formId === formId
    )?.attributes
    const competition = new Competition(
      targetApplicant.competition.data.attributes.name,
      targetApplicant.competition.data.attributes.formId,
      targetApplicant.competition.data.attributes.sheetColumnMap,
      targetApplicant.competition.data.attributes.attributeDisplayNameMap
    )
    const { sheetColumnMap, attributeDisplayNameMap } = targetApplicant
    return new Application(
      competition,
      formId,
      sheetColumnMap,
      attributeDisplayNameMap
    ).toJSON()
  }
}

export default async function Home(props: Props) {
  const application = await getApplication(props.params.formId)
  console.log(application)

  return (
    <div className="mx-auto w-4/5 h-full flex flex-col justify-center text-center">
      {application && <ClientContainer application={application} />}
    </div>
  )
}
