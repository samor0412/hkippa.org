export class Competition {
  constructor(
    private _name: string,
    private _formId: string,
    private _sheetColumnMap: Record<string, any>
  ) {}

  public get name() {
    return this._name
  }

  public get formId() {
    return this._formId
  }

  public get sheetColumnMap() {
    return this._sheetColumnMap
  }

  public toJSON() {
    return {
      name: this.name,
      formId: this.formId,
      sheetColumnMap: this.sheetColumnMap,
    }
  }
}
