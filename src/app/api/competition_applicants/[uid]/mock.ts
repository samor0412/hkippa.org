import { Applicant } from '@/domain/model/Applicant'
import { Application } from '@/domain/model/Application'
import { Competition } from '@/domain/model/Competition'

export const MOCK_APPLICATION = new Applicant(
  new Application(
    'uid',
    new Competition(
      '2024 樂詣音樂節 - 鋼琴/弦樂錄影比賽',
      '2024 樂詣音樂節 - 鋼琴/弦樂錄影比賽',
      'Beaux Arts Music Festival - Piano & String Video Competition'
    ),
    '',
    {
      Mark: 'mark',
      Award: 'award',
      Comment: 'comment',
      'Class Code': 'classCode',
      'Mark Sheet': 'markSheetLink',
      Certificate: 'certificateLink',
      '日期/Date': 'date',
      出生日期: 'birthDate',
      'Mailing Address': 'mailAddress',
      '比賽 Competition': 'competitionName',
      '參賽者 英文名': 'participantNameEn',
      '參賽者 中文 姓名': 'participantNameZh',
      '參賽編號 Competitor No.': 'competitorNumber',
      '報到時間/Reporting Time': 'reportTime',
      '比賽場地/Competing Venue': 'venue',
      '比賽時間/Competition Time': 'competitionTime',
      '比賽項目 Competition Class': 'competitionClass',
    },
    {
      date: {
        order: 6,
        fieldName: '比賽日期 Date',
        fieldType: 'text',
      },
      venue: {
        order: 5,
        fieldName: '比賽場地 Venue',
        fieldType: 'text',
      },
      birthDate: {
        order: 3,
        fieldName: '出生日期<br/>Date of Birth',
        fieldType: 'text',
      },
      reportTime: {
        order: 7,
        fieldName: '報到時間<br/>Reporting Time',
        fieldType: 'text',
      },
      competitionTime: {
        order: 8,
        fieldName: '比賽時間<br/>Competition Time',
        fieldType: 'text',
      },
      competitionClass: {
        order: 4,
        fieldName: '比賽項目<br/>Competition Class',
        fieldType: 'text',
      },
      competitorNumber: {
        order: 0,
        fieldName: '參賽編號<br/>Competitor No.',
        fieldType: 'text',
      },
      participantNameEn: {
        order: 1,
        fieldName: '參賽者英文全名<br/>Full name of participant in English ',
        fieldType: 'text',
      },
      participantNameZh: {
        order: 2,
        fieldName: '參賽者中文全名<br/>Full name of participant in Chinese',
        fieldType: 'text',
      },
    },
    []
  ),
  'test',
  'tester',
  '測試員',
  new Date(),
  'Test Case',
  new Date(),
  '13:00',
  '14:00',
  'Hong Kong'
)
