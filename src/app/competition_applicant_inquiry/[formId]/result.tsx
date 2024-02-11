import { Submission } from '@/app/api/types/form'

interface Props {
  submissions: Submission[]
  rowNameMap: Record<string, string>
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
              {Object.entries(rowNameMap).map(
                ([fieldKey, fieldName]) =>
                  rowNameMap[fieldKey] && (
                    <tr key={fieldKey}>
                      <td
                        className="border border-slate-700 whitespace-pre-line"
                        dangerouslySetInnerHTML={{ __html: fieldName }}
                      ></td>
                      <td className="border border-slate-700 whitespace-pre-line">
                        {submission?.[fieldKey as keyof Submission]}
                      </td>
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
