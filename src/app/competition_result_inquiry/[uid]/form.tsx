import { Controller, useForm } from 'react-hook-form'
import ReactDateInputs from 'react-date-inputs'
import Image from 'next/image'
import { isDate } from 'lodash'

type UseFormReturn = ReturnType<
  typeof useForm<{
    participantNameEn: string
    birthDate: Date
  }>
>

interface Props {
  useFormReturn: UseFormReturn
  onSubmit: ReturnType<UseFormReturn['handleSubmit']>
}
export const Form = ({ useFormReturn, onSubmit }: Props) => {
  const {
    register,
    control,
    formState: { isValid, isSubmitting },
  } = useFormReturn

  return (
    <form>
      <div className="my-8 flex flex-col justify-between gap-5">
        <div className="flex flex-col">
          <label>
            參賽者英文全名
            <br />
            Full name of participant in English
          </label>
          <input
            type="text"
            {...register('participantNameEn', { required: true })}
          />
          <div className="text-sm text-red-600 mt-2">
            (請輸入報名表上當時填寫的的英文全名)
          </div>
          <div className="text-sm text-red-600 mt-1">
            (Please enter the English full name as on enrolment form)
          </div>
        </div>
        <div className="flex flex-col [&_input]:w-1/3">
          <label>
            出生日期
            <br />
            Date of Birth
          </label>
          <Controller
            name="birthDate"
            control={control}
            rules={{ required: true, validate: (date) => isDate(date) }}
            render={({ field }) => (
              <ReactDateInputs onChange={(date) => field.onChange(date)} />
            )}
          ></Controller>
          <div className="text-sm text-red-600 mt-2">
            (請輸入報名表上當時填寫的的出生日期)
          </div>
          <div className="text-sm text-red-600 mt-1">
            (Please enter the Date of Birth as on enrolment form)
          </div>
        </div>
      </div>
      <button
        onClick={onSubmit}
        disabled={!isValid}
        className="disabled:opacity-30 mx-auto my-3 px-1 py-2 w-40 bg-blue-200 border-blue-700 border-2 hover:opacity-40 flex justify-center"
      >
        {isSubmitting ? (
          <Image src="/loading.gif" width="18" height="18" alt="loading" />
        ) : (
          'Submit'
        )}
      </button>
    </form>
  )
}
