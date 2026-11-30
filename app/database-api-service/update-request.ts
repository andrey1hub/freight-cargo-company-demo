import { AbstractRequest } from './abstract-request';
import { DatabaseService } from './database.service';
import { DbEntryData, DbLoadsEntryData, DbSettingsEntryData, DbRequest } from './models';

export class UpdateRequest extends AbstractRequest {

  constructor(private dbService: DatabaseService) {
    super()
  }

  getProcessorName(requestData: DbRequest<DbLoadsEntryData | Array<DbSettingsEntryData>>): string {
    let type: string = requestData.type
    let entity: string = requestData.entity
    return type && entity && 'update' + type[0].toLocaleUpperCase() + type.substring(1) + entity[0].toLocaleUpperCase() + entity.substring(1) || ''
  }

  updateRow(requestData: DbRequest<DbEntryData>): string {
    let parsed = this.dbService.readParsedDBTable(requestData.type)
    let entry = {} as DbEntryData

    DatabaseService.DB_SCHEMA[requestData.type].forEach((key: string) => {
      if (requestData.data && typeof requestData.data[key] === 'string') {
        entry[key] = requestData.data[key]
      }
    })

    parsed = parsed?.map((item: DbEntryData) => item.id === entry.id ? entry : item) || []
    this.dbService.updateDBTable(requestData.type, JSON.stringify(parsed))
    return requestData.data?.id || ''
  }
  updateRowsList(type: string, parsed: Array<DbEntryData>): Array<string> {
    return parsed.map(data => this.updateRow({
      action: 'update',
      type,
      entity: 'entry',
      data
    }))
  }
  updateSettingsCollection(requestData: DbRequest<Array<DbSettingsEntryData>>): Array<string> {
    return this.updateRowsList(requestData.type, requestData.data?.filter(item => item.property !== 'currentDepartment' && item.property !== 'unitsSystem') || [])
  }
  updateLoadsEntry(requestData: DbRequest<DbLoadsEntryData>): string {
    return this.updateRow(requestData)
  }

}
