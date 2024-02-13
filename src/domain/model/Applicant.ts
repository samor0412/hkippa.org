import dayjs from 'dayjs'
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
    private _competitionTime: string,
    private _venue: string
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
  public get venue() {
    return this._venue
  }

  public toJSON() {
    return {
      application: this.application,
      competitorNumber: this.competitorNumber,
      participantNameEn: this.participantNameEn,
      participantNameZh: this.participantNameZh,
      birthDate: dayjs(this.birthDate).format('YYYY-MM-DD'),
      competitionClass: this.competitionClass,
      date: dayjs(this.date).format('YYYY-MM-DD'),
      reportTime: this.reportTime,
      competitionTime: this.competitionTime,
      venue: this.venue,
    }
  }
}
