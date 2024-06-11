import dayjs from 'dayjs'
import { Result } from './Result'

export class Competitor {
  constructor(
    private _fromResult: Result,
    private _competitorNumber: string,
    private _participantNameEn: string,
    private _participantNameZh: string,
    private _birthDate: Date,
    private _mailAddress: string,
    private _classCode: string,
    private _competitionClass: string,
    private _award: string,
    private _mark: string,
    private _comment: string,
    private _markSheetLink: string,
    private _phoneNumber: string,
    private _extraInfo: Record<string, any> = {}
  ) {}

  public get fromResult() {
    return this._fromResult
  }
  public get competitorNumber() {
    return this._competitorNumber
  }
  public get participantNameEn() {
    return this._participantNameEn
  }
  public get participantNameZh() {
    return this._participantNameZh
  }
  public get birthDate() {
    return this._birthDate
  }
  public get mailAddress() {
    return this._mailAddress
  }
  public get classCode() {
    return this._classCode
  }
  public get competitionClass() {
    return this._competitionClass
  }
  public get award() {
    return this._award
  }
  public get mark() {
    return this._mark
  }
  public get comment() {
    return this._comment
  }
  public get markSheetLink() {
    return this._markSheetLink
  }
  public get phoneNumber() {
    return this._phoneNumber
  }
  public get extraInfo() {
    return this._extraInfo
  }

  public toJSON() {
    return {
      ...this.extraInfo,
      fromResult: this.fromResult.toJSON(),
      competitorNumber: this.competitorNumber,
      participantNameEn: this.participantNameEn,
      participantNameZh: this.participantNameZh,
      birthDate: dayjs(this.birthDate).format('YYYY-MM-DD'),
      mailAddress: this.mailAddress,
      classCode: this.classCode,
      competitionClass: this.competitionClass,
      award: this.award,
      mark: this.mark,
      comment: this.comment,
      markSheetLink: this.markSheetLink,
      phoneNumber: this.phoneNumber,
    }
  }
}
