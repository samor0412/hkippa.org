export class Competition {
  constructor(private _name: string) {}

  public get name() {
    return this._name
  }

  public toJSON() {
    return {
      name: this.name,
    }
  }
}
