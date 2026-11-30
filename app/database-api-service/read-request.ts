import { AbstractRequest } from './abstract-request';
import { DatabaseService } from './database.service';
import { DbEntryData, DbLoadsEntryData, DbSettingsEntryData, DbRequest, DbOptionData, DbResponseLoadsEntryData, DbData, DbResponseLoadsSummaryData, DbOptionsData } from './models';
import { initialSettings } from './initial-settings';
import { options } from '@app/data/options';

export class ReadRequest extends AbstractRequest {
  private optionsData: DbOptionsData = AbstractRequest.uniqueCopy(options)
  private getLoadOptionsData(load: DbLoadsEntryData | DbResponseLoadsEntryData): DbResponseLoadsEntryData {
    return {
      ...load,
      status: this.optionsData.statuses.find((item: DbOptionData) => item.id === load.status) || load.status,
      fromDepartment: this.optionsData.departments.find((item: DbOptionData) => item.id === load.fromDepartment) || load.fromDepartment,
      toDepartment: this.optionsData.departments.find((item: DbOptionData) => item.id === load.toDepartment) || load.toDepartment,
      service: this.optionsData.services.find((item: DbOptionData) => item.id === load.service) || load.service,
      packaging: this.optionsData.packagings.find((item: DbOptionData) => item.id === load.packaging) || load.packaging
    }
  }

  constructor(private dbService: DatabaseService) {
    super()
  }

  getProcessorName(requestData: DbRequest<DbEntryData | null>): string {
    let entity: string = requestData.entity
    let type: string = requestData.type
    return type && entity && 'read' + type[0].toLocaleUpperCase() + type.substring(1) + entity[0].toLocaleUpperCase() + entity.substring(1) || ''
  }

  readRow(table: string, id: string): DbEntryData | null {
    return this.dbService.readParsedDBTable(table)?.find(item => item.id === id) || null
  }
  readSettingsCollection(requestData: DbRequest<null>): DbData<Array<DbSettingsEntryData>> {
    let parsed = this.dbService.readParsedDBTable(requestData.type) || []

    if (!parsed.length) {
      parsed = AbstractRequest.uniqueCopy(initialSettings)
      parsed.push({
        id: '',
        property: 'firstRunOfApp',
        modifier: 'text',
        stackId: '',
        value: 'yes'
      })
    }

    return {
      data: parsed as Array<DbSettingsEntryData>
    }
  }
  readLoadsCollection(requestData: DbRequest<null>): DbData<Array<DbResponseLoadsEntryData>> {
    let parsed = this.dbService.readParsedDBTable(requestData.type) as Array<DbResponseLoadsEntryData>

    parsed = parsed.map((entry: DbResponseLoadsEntryData) => this.getLoadOptionsData({
      id: entry.id,
      formed: entry.formed,
      status: entry.status,
      fromDepartment: entry.fromDepartment,
      toDepartment: entry.toDepartment,
      service: entry.service,
      packaging: entry.packaging
    }))
    return {
      data: parsed.length && parsed || []
    }
  }
  readLoadsEntry(requestData: DbRequest<DbEntryData>): DbData<DbResponseLoadsEntryData> {
    let entry: DbLoadsEntryData = this.readRow(requestData.type, requestData.data?.id || '') as DbLoadsEntryData
    if (!entry) return {
      data: null
    }
    return {
      data: this.getLoadOptionsData({ ...entry })
    }
  }
  readLoadsSummary(requestData: DbRequest<null>): DbData<DbResponseLoadsSummaryData> {
    let parsed = this.dbService.readParsedDBTable(requestData.type) as Array<DbLoadsEntryData>
    let summary: any = {}

    summary.totalRecords = parsed.length
    summary.totalInStorage = 0
    summary.totalWeight = 0
    summary.totalVolume = 0
    summary.totalByDepartment = {}
    summary.totalByService = {}
    summary.totalByPackaging = {}
    if (parsed.length) {
      parsed.forEach(entry => {
        if (entry.status === '1') {
          summary.totalInStorage++

          summary.totalWeight += parseFloat(entry.weight)
          summary.totalVolume += parseFloat(entry.length) * parseFloat(entry.width) * parseFloat(entry.height)

          if (summary.totalByDepartment[entry.toDepartment]) {
            summary.totalByDepartment[entry.toDepartment]++
          } else {
            summary.totalByDepartment[entry.toDepartment] = 1
          }
          if (summary.totalByService[entry.service]) {
            summary.totalByService[entry.service]++
          } else {
            summary.totalByService[entry.service] = 1
          }
          if (summary.totalByPackaging[entry.packaging]) {
            summary.totalByPackaging[entry.packaging]++
          } else {
            summary.totalByPackaging[entry.packaging] = 1
          }
        }
      })
    }
    return { data: summary }
  }

}
