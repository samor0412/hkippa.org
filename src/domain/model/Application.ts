import { Competition } from './Competition'

export class Application {
  constructor(
    private _competition: Competition,
    private _formId: string,
    private _sheetColumnMap: Record<string, any>,
    private _attributeDisplayNameMap: Record<string, any>
  ) {}
  public get competition() {
    return this._competition
  }
  public get formId() {
    return this._formId
  }
  public get sheetColumnMap() {
    return this._sheetColumnMap
  }
  public get attributeDisplayNameMap() {
    return this._attributeDisplayNameMap
  }

  public toJSON() {
    return {
      competition: this.competition.toJSON(),
      formId: this.formId,
      sheetColumnMap: this.sheetColumnMap,
      attributeDisplayNameMap: this.attributeDisplayNameMap,
    }
  }
}
