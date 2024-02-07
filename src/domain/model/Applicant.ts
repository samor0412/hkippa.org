import { Application } from './Application'

export class Applicant {
  constructor(
    private _application: Application,
    private _competitorNumber: string,
    private _participantNameEn: string,
    private _participantNameZh: string,
    private _birthDate: Date,
    private _competitionClass: string,
    private _date: Date,
    private _reportTime: string,
    private _competitionTime: string
  ) {}

  public get application() {
    return this._application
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
  public get competitionClass() {
    return this._competitionClass
  }
  public get date() {
    return this._date
  }
  public get reportTime() {
    return this._reportTime
  }
  public get competitionTime() {
    return this._competitionTime
  }
}
