import { AbstractRequest } from './abstract-request';
import { DatabaseService } from './database.service';
import { DbEntryData, DbLoadsEntryData, DbSettingsEntryData, DbRequest, DbSortHandlers } from './models';

export class CreateRequest extends AbstractRequest {

  constructor(private dbService: DatabaseService) {
    super()
  }

  getProcessorName(requestData: DbRequest<DbLoadsEntryData | Array<DbSettingsEntryData>>): string {
    let type: string = requestData.type
    let entity: string = requestData.entity
    return type && entity && 'create' + type[0].toLocaleUpperCase() + type.substring(1) + entity[0].toLocaleUpperCase() + entity.substring(1) || ''
  }

  createRow(requestData: DbRequest<DbEntryData>, dbIdPrefix?: string, sortType?: string): string {
    let parsed: Array<DbEntryData> | null = this.dbService.readParsedDBTable(requestData.type)
    let id: string = AbstractRequest.uniqueIdGenerator()
    let sortHandlers: DbSortHandlers = {
      formed: (first: DbLoadsEntryData, second: DbLoadsEntryData) => parseInt(first.formed) - parseInt(second.formed)
    }
    let entry = {} as DbEntryData

    if (dbIdPrefix) id = dbIdPrefix.concat('_').concat(id)

    DatabaseService.DB_SCHEMA[requestData.type].forEach((key: string) => {
      if (typeof requestData.data?.[key] === 'string') {
        entry[key] = requestData.data[key]
      }
    })

    parsed?.push({ ...entry, id })

    if (typeof sortType === 'string' &&
      typeof sortHandlers[sortType] === 'function') parsed?.sort(sortHandlers[sortType])

    this.dbService.updateDBTable(requestData.type, JSON.stringify(parsed))

    return id
  }
  createRowsList(type: string, parsed: Array<DbEntryData>, dbIdPrefix?: string, sortType?: string): Array<string> {
    return AbstractRequest.uniqueCopy(parsed).map((data: DbEntryData) => {
      return this.createRow({
        action: 'create',
        type,
        entity: 'entry',
        data
      }, dbIdPrefix, sortType)
    })
  }
  createSettingsCollection(requestData: DbRequest<Array<DbSettingsEntryData>>): Array<string> {
    return this.createRowsList(requestData.type, requestData.data as Array<DbSettingsEntryData>)
  }
  createLoadsEntry(requestData: DbRequest<DbLoadsEntryData>): string {
    if (requestData.data) {
      requestData.data.formed = '' + (new Date()).getTime()
      requestData.data.status = '1'
    }
    return this.createRow(requestData)
  }

}
