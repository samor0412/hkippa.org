import { Competition } from './Competition'

export class Competitor {
  constructor(
    private _competition: Competition,
    private _competitorNumber: string,
    private _participantNameEn: string,
    private _participantNameZh: string,
    private _birthDate: Date,
    private _className: string,
    private _mailAddress: string,
    private _classCode: string,
    private _award: string,
    private _mark: string,
    private _comment: string,
    private _markSheetLink: string,
    private _phoneNumber: string
  ) {}

  public get competition() {
    return this._competition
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
  public get className() {
    return this._className
  }
  public get mailAddress() {
    return this._mailAddress
  }
  public get classCode() {
    return this._classCode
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
}
