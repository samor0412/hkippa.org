export class Competition {
  constructor(
    private _name: string,
    private _nameZh: string,
    private _nameEn: string
  ) {}

  public get name() {
    return this._name
  }

  public get nameZh() {
    return this._nameZh
  }

  public get nameEn() {
    return this._nameEn
  }

  public toJSON() {
    return {
      name: this.name,
      nameZh: this.nameZh,
      nameEn: this.nameEn,
    }
  }
}
