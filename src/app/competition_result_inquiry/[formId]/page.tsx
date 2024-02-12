// 'use client'
// import React, { ReactElement, useCallback, useState } from 'react'
// import Image from 'next/image'
// import { Submission } from '../../api/types/form'
// import ReactDateInputs from 'react-date-inputs'
// import dayjs from 'dayjs'
// import axios from 'axios'
// import { COMPETITION_RESULT_FORMS } from '../../api/constants'

// interface FormValues {
//   participantNameEn: string
//   birthDate?: Date
// }

// const TABLE_ITEM: Record<
//   string,
//   {
//     fieldType: 'text' | 'link'
//     fieldName: string
//     remark?: string | ReactElement
//     remarkWhen?: (value: any) => boolean
//   }
// > = {
//   competitorNumber: {
//     fieldType: 'text',
//     fieldName: '參賽編號\nCompetitor Number',
//   },
//   participantNameEn: { fieldType: 'text', fieldName: '英文姓名\nEnglish Name' },
//   participantNameZh: { fieldType: 'text', fieldName: '中文姓名\nChinese Name' },
//   classCode: { fieldType: 'text', fieldName: '組別編號\nClass Code' },
//   competitionClass: { fieldType: 'text', fieldName: '組別名稱\nClass Name' },
//   award: {
//     fieldType: 'text',
//     fieldName: '獎項\nAward',
//     remark: (
//       <div>
//         分紙、證書及獎項(獎座/獎牌)將會以順豐到付形式或其他方式於大約四星期內寄出。
//         <br />
//         Mark sheets, certificates and trophies/medals will be delivered through
//         SF Express (delivery fee to be paid by receivers) or other mailing
//         methods in about 4 weeks.
//       </div>
//     ),
//   },
//   mark: { fieldType: 'text', fieldName: '分數\nMark' },
//   markSheetLink: {
//     fieldType: 'link',
//     fieldName: '下載分紙\nDownload Mark Sheet',
//   },
// }

// export default function Home({ params }: { params: { formId: string } }) {
//   const competitionName = COMPETITION_RESULT_FORMS[0].name
//   const [formValues, setFormValues] = useState<FormValues>({
//     participantNameEn: '',
//   })
//   const [submissions, setSubmissions] = useState<Submission[] | null>(null)
//   const [isLoading, setIsLoading] = useState(false)
//   const [isError, setIsError] = useState(false)
//   const isFilled = formValues.participantNameEn && formValues.birthDate
//   const onSubmit = useCallback(async () => {
//     if (isLoading) {
//       return false
//     }
//     try {
//       setIsLoading(true)
//       const res = await axios({
//         method: 'get',
//         url: `/api/competition_competitors/${params.formId}`,
//         params: {
//           ...formValues,
//           birthDate: dayjs(formValues.birthDate).format('YYYY-MM-DD'),
//         },
//         timeout: 5000,
//       })

//       const result = await res.data

//       if (!result.competitors) {
//         throw 'Something went wrong'
//       }

//       setFormValues({ participantNameEn: '' })
//       setSubmissions(result.competitors)
//     } catch (e) {
//       setIsError(true)
//     } finally {
//       setIsLoading(false)
//     }
//   }, [formValues, isLoading, params.formId])

//   const clear = useCallback(() => {
//     setSubmissions(null)
//     setIsError(false)
//   }, [setSubmissions])

//   if (isError) {
//     return (
//       <div className="mx-auto w-4/5 h-full flex flex-col justify-center text-center">
//         <h1 className="my-8">Something went wrong. Try it again later</h1>
//         <button
//           onClick={clear}
//           className="mx-auto my-3 px-1 py-2 w-40 bg-blue-200 border-blue-700 border-2 hover:opacity-40"
//         >
//           Back
//         </button>
//       </div>
//     )
//   }

//   return (
//     <div className="mx-auto w-4/5 h-full flex flex-col justify-center text-center">
//       <Image
//         className="self-center"
//         src="/logo.png"
//         alt="HKIPPA"
//         width={140}
//         height={20}
//         priority
//       />
//       <h6 className="text-sm">
//         <b>香港國際鋼琴教學法協會 (HKIPPA) 主辦</b>
//       </h6>
//       <h1 className="my-6 whitespace-pre-line">{competitionName}</h1>
//       <h3>
//         賽果公布
//         <br />
//         Result Announcement
//       </h3>
//       {!submissions ? (
//         <>
//           <div className="my-8 flex flex-col justify-between gap-5">
//             <div className="flex flex-col">
//               <label>
//                 參加者英文全名
//                 <br />
//                 Full name of participant in English
//               </label>
//               <input
//                 type="text"
//                 name="participantNameEn"
//                 value={formValues.participantNameEn}
//                 onChange={(e) =>
//                   setFormValues((curr) => ({
//                     ...curr,
//                     participantNameEn: e.target.value,
//                   }))
//                 }
//               />
//             </div>
//             <div className="flex flex-col [&_input]:w-1/3">
//               <label>
//                 出生日期
//                 <br />
//                 Date of Birth
//               </label>
//               <ReactDateInputs
//                 value={formValues.birthDate}
//                 onChange={(birthDate) => {
//                   if (birthDate) {
//                     setFormValues((curr) => ({
//                       ...curr,
//                       birthDate,
//                     }))
//                   }
//                 }}
//               />
//             </div>
//           </div>
//           {isFilled && (
//             <button
//               onClick={onSubmit}
//               className="mx-auto my-3 px-1 py-2 w-40 bg-blue-200 border-blue-700 border-2 hover:opacity-40 flex justify-center"
//             >
//               {isLoading ? (
//                 <Image
//                   src="/loading.gif"
//                   width="18"
//                   height="18"
//                   alt="loading"
//                 />
//               ) : (
//                 'Submit'
//               )}
//             </button>
//           )}
//         </>
//       ) : (
//         <>
//           <div className="flex flex-col gap-14 my-8">
//             {submissions?.map((submission, index) => (
//               <div key={index}>
//                 <table
//                   key={index}
//                   className="border-collapse border border-slate-500 w-full"
//                 >
//                   {Object.entries(TABLE_ITEM).map(
//                     ([
//                       fieldKey,
//                       { fieldName, remark, fieldType, remarkWhen },
//                     ]) =>
//                       TABLE_ITEM[fieldKey] && (
//                         <tr key={fieldKey}>
//                           <td className="border border-slate-700 whitespace-pre-line">
//                             {fieldName}
//                           </td>
//                           <td className="border border-slate-700 whitespace-pre-line p-3 align-middle">
//                             {(() => {
//                               switch (fieldType) {
//                                 case 'link':
//                                   return (
//                                     <a
//                                       target="_blank"
//                                       href={
//                                         submission?.[
//                                         fieldKey as keyof Submission
//                                         ]
//                                       }
//                                     >
//                                       Download
//                                     </a>
//                                   )
//                                 case 'text':
//                                 default:
//                                   return submission?.[
//                                     fieldKey as keyof Submission
//                                   ]
//                               }
//                             })()}
//                             {remark &&
//                               (!remarkWhen ||
//                                 remarkWhen(
//                                   submission?.[fieldKey as keyof Submission]
//                                 )) && (
//                                 <>
//                                   <br />
//                                   <br />
//                                   <b className="text-sm">{remark}</b>
//                                 </>
//                               )}
//                           </td>
//                         </tr>
//                       )
//                   )}
//                 </table>
//               </div>
//             ))}
//           </div>
//           {submissions?.length === 0 && <h3> No result is found.</h3>}
//           <button
//             onClick={clear}
//             className="mx-auto my-5 px-1 py-2 w-40 bg-blue-200 border-blue-700 border-2 hover:opacity-40"
//           >
//             Back
//           </button>
//         </>
//       )}
//     </div>
//   )
// }

import React from 'react'
import { ClientContainer } from './clientContainer'
import { Competition } from '@/domain/model/Competition'

interface Props {
  params: { formId: string }
}
const isServer = typeof window === 'undefined'
async function getCompetition(formId: string) {
  const res = await fetch(
    `${
      isServer ? process.env.STRAPI_URL : process.env.STRAPI_WEB_URL
    }/competitions?populate=*` || '',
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
    const targetCompetition = result.find(
      ({ attributes }: { attributes: any }) => attributes.formId === formId
    )?.attributes
    return new Competition(
      targetCompetition.name,
      targetCompetition.formId,
      targetCompetition.sheetColumnMap,
      targetCompetition.attributeDisplayNameMap
    ).toJSON()
  }
}

export default async function Home(props: Props) {
  const competition = await getCompetition(props.params.formId)
  console.log(competition)

  return (
    <div className="mx-auto w-4/5 h-full flex flex-col justify-center text-center">
      {competition && <ClientContainer competition={competition} />}
    </div>
  )
}
