export const FORMS = [
    { name: '2023 樂詣音樂節 Beaux Arts Music Festival - Group', id: '231544801502446' },
    { name: '2023 樂詣音樂節 Beaux Arts Music Festival - Individual', id: '231545031094448' },
]

export const FORM_IDS = FORMS.map(form => form.id)

export const FIELD_NAME_SUBMISSION_KEY_MAP: Record<string, any> = {
    '性別 Gender': 'gender',
    '出生日期 Date of Birth': 'birthDate',
    'Affiliation / Instructor': 'intructorName',
    '指導老師 或 所屬的音樂中心 中文名字 Chinese Name of Affiliation / Instructor': 'intructorName',
    '指導老師 或 所屬的音樂中心 英文名字 English Name of Affiliation / Instructor': 'intructorName',
    '選擇比賽項目 Competition Class Selection': 'competitionName',
    '參加者 英文 全名 Full name of Participant (in English)': 'participantName',
    '日期/Date': 'date',
    '報到時間/Reporting time': 'reportTime',
    '比賽開場時間/Start time': 'startTime',
    '完結時間/End time': 'endTime',
    '地點/Venue': 'venue',
}