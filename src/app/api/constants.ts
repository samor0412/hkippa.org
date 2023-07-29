export const FORMS = [
    { name: '2023 樂詣音樂節 Beaux Arts Music Festival', id: '232089013342448' },
]

export const FORM_IDS = FORMS.map(form => form.id)

export const FIELD_NAME_SUBMISSION_KEY_MAP: Record<string, any> = {
    '比賽 Competition': 'competitionName',
    '參賽編號 Competitor No.': 'competitorNumber',
    '參加者 英文名': 'participantNameEn',
    '參加者 中文 姓名': 'participantNameZh',
    '出生日期': 'birthDate',
    '比賽項目 Competition Class': 'competitionClass',
    '比賽場地/Competing Venue': 'venue',
    '日期/Date': 'date',
    '報到時間/Reporting Time': 'reportTime',
    '比賽時間/Competition Time': 'competitionTime',
}