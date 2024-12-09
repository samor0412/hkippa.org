import { Submission } from '@/app/api/types/form'

interface Props {
  submissions: Submission[]
  rowNameMap: Record<string, any>
  goBack: () => void
}

export const Result = ({ submissions, rowNameMap, goBack }: Props) => {
  return (
    <>
      <div className="flex flex-col gap-14 my-8">
        {submissions?.map((submission, index) => (
          <div key={index}>
            <table
              key={index}
              className="border-collapse border border-slate-500 w-full"
            >
              {Object.entries(rowNameMap)
                .sort(
                  ([_, { order: orderA }], [__, { order: orderB }]) =>
                    orderA - orderB
                )
                .map(
                  ([fieldKey, { fieldName, remark, fieldType }]) =>
                    rowNameMap[fieldKey] && (
                      <tr key={fieldKey}>
                        <td
                          className="border border-slate-700 whitespace-pre-line"
                          dangerouslySetInnerHTML={{ __html: fieldName }}
                        />
                        <td
                          className="border border-slate-700 whitespace-pre-line p-3 align-middle"
                          dangerouslySetInnerHTML={{
                            __html: (() => {
                              let htmlString = ''
                              switch (fieldType) {
                                case 'link':
                                  htmlString += `
                                <a target="_blank"
                                  href={
                                    submission?.[fieldKey as keyof Submission]
                                  }
                                >
                                  
                                  Download
                                </a>
                              `
                                  break
                                case 'text':
                                default:
                                  htmlString +=
                                    submission?.[
                                      fieldKey as keyof Submission
                                    ] || ''
                              }

                              if (remark) {
                                htmlString += `
                                <br />
                                <br />
                                <b className="text-sm">${remark}</b>
                              `
                              }
                              return htmlString
                            })(),
                          }}
                        ></td>
                      </tr>
                    )
                )}
            </table>
          </div>
        ))}
      </div>
      {submissions?.length === 0 && <h3> No result is found.</h3>}
      <button
        onClick={goBack}
        className="mx-auto my-5 px-1 py-2 w-40 bg-blue-200 border-blue-700 border-2 hover:opacity-40"
      >
        Back
      </button>
    </>
  )
}
