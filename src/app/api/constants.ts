export const SUBMISSION_FORMS = [
  {
    name: '2023 精英鋼琴大獎賽',
    formId: '233437847043459',
    sheetColumnMap: {
      '比賽 Competition': 'competitionName',
      '參賽編號 Competitor No.': 'competitorNumber',
      '參賽者 英文名': 'participantNameEn',
      '參賽者 中文 姓名': 'participantNameZh',
      出生日期: 'birthDate',
      '比賽項目 Competition Class': 'competitionClass',
      '比賽場地/Competing Venue': 'venue',
      '日期/Date': 'date',
      '報到時間/Reporting Time': 'reportTime',
      '比賽時間/Competition Time': 'competitionTime',

      'Mailing Address': 'mailAddress',
      'Class Code': 'classCode',
      Award: 'award',
      Mark: 'mark',
      Comment: 'comment',
      Certificate: 'certificateLink',
      'Mark Sheet': 'markSheetLink',
    },
  },
]
export const SUBMISSION_FORM_IDS = SUBMISSION_FORMS.map((form) => form.formId)

export const COMPETITION_RESULT_FORMS = [
  {
    name: '精英鋼琴大獎賽-錄影比賽\nPiano Competition for Elite Performers- Video Competition',
    id: '240244076951455',
  },
]
export const COMPETITION_RESULT_FORM_IDS = COMPETITION_RESULT_FORMS.map(
  (form) => form.id
)

export const FIELD_NAME_SUBMISSION_KEY_MAP: Record<string, any> =
  SUBMISSION_FORMS[0].sheetColumnMap

export const FIELD_NAME_COMPETITION_RESULT_KEY_MAP: Record<string, any> = {
  '比賽 Competition': 'competitionName',
  '參賽編號 Competitor No.': 'competitorNumber',
  '參賽者 英文名': 'participantNameEn',
  '參賽者 中文 姓名': 'participantNameZh',
  出生日期: 'birthDate',
  '比賽項目 Competition Class': 'competitionClass',
  'Mailing Address': 'mailAddress',
  'Class Code': 'classCode',
  Award: 'award',
  Mark: 'mark',
  Comment: 'comment',
  'Telephone Number': 'phone',
  'Mark Sheet': 'markSheetLink',
}
