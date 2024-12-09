import React from 'react'
import { ClientContainer } from './clientContainer'
import { Competition as CompetitionModel } from '@/domain/model/Competition'
import { Result as ResultModel } from '@/domain/model/Result'

interface Props {
  params: { uid: string }
}
const isServer = typeof window === 'undefined'
async function getResult(uid: string) {
  const res = await fetch(
    `${
      isServer ? process.env.STRAPI_URL : process.env.STRAPI_WEB_URL
    }/competition-results?populate=*` || '',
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
    const targetResult = result.find(
      ({ attributes }: { attributes: any }) => attributes.formId === uid
    )?.attributes
    const competition = new CompetitionModel(
      targetResult.competition.data.attributes.name,
      targetResult.competition.data.attributes.nameZh,
      targetResult.competition.data.attributes.nameEn
    )
    return new ResultModel(
      targetResult.uid,
      competition,
      targetResult.formId,
      targetResult.sheetColumnMap,
      targetResult.attributeDisplayNameMap
    ).toJSON()
  }
}

export default async function Home(props: Props) {
  const result = await getResult(props.params.uid)
  console.log(result)

  return (
    <div className="mx-auto w-4/5 h-full flex flex-col justify-center text-center">
      {result && <ClientContainer result={result} />}
    </div>
  )
}
