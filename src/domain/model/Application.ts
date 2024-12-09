import { BlocksContent } from '@strapi/blocks-react-renderer'
import { Competition } from './Competition'

export class Application {
  constructor(
    private _uid: string,
    private _competition: Competition,
    private _formId: string,
    private _sheetColumnMap: Record<string, any>,
    private _attributeDisplayNameMap: Record<string, any>,
    private _description: BlocksContent
  ) {}
  public get uid() {
    return this._uid
  }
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
  public get description() {
    return this._description
  }

  public toJSON() {
    return {
      uid: this.uid,
      competition: this.competition.toJSON(),
      formId: this.formId,
      sheetColumnMap: this.sheetColumnMap,
      attributeDisplayNameMap: this.attributeDisplayNameMap,
      description: this.description,
    }
  }
}
