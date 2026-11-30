import { Service, inject } from '@angular/core';

import { DataService } from './data.service';
import { AbstractStorageService } from './abstract-storage.service';
import { LoadsFilterService } from './loads-filter.service';
import { LoadsEntryData } from '@app/models/loads-entry-data.public';
import { FilterLoadsFullData } from '@app/models/filter-loads-full-data.public';
import { LoadsEntryFullData } from '@app/models/loads-entry-full-data.public';
import { LoadsSummary } from '@app/models/loads-summary.public';
import { Data } from '@app/models/data.public';
import { EntryData } from '@app/models/entry-data.public';

@Service()
export class LoadsService extends AbstractStorageService {
  public static SERVICE_DATA_TYPE: string = 'loads'

  private dataService: DataService = inject(DataService)
  private loadsFilterService: LoadsFilterService = inject(LoadsFilterService)

  constructor() {
    super()
  }

  createLoad(handler: Function, data: LoadsEntryData): void {
    this.processRequest(
      this.dataService.createRequest(LoadsService.SERVICE_DATA_TYPE, DataService.ENTITY_ENTRY, data),
      (loadId: string) => {
        this.setStorage([])
        handler(loadId)
      }
    )
  }
  readLoad(handler: Function, data: EntryData): void {
    this.processRequest(
      this.dataService.readRequest(LoadsService.SERVICE_DATA_TYPE, DataService.ENTITY_ENTRY, data),
      (response: Data<LoadsEntryFullData>) => {
        handler(response.data)
      }
    )
  }
  updateLoad(handler: Function, data: LoadsEntryData): void {
    this.processRequest(
      this.dataService.updateRequest(LoadsService.SERVICE_DATA_TYPE, DataService.ENTITY_ENTRY, data),
      (loadId: string) => {
        this.setStorage([])
        handler(loadId)
      }
    )
  }
  deleteLoad(handler: Function, data: EntryData): void {
    this.processRequest(
      this.dataService.deleteRequest(LoadsService.SERVICE_DATA_TYPE, data),
      (isDeleted: boolean) => {
        if (isDeleted) {
          this.setStorage([])
        }
        handler(isDeleted)
      }
    )
  }

  readLoadsList(handler: Function): void {
    if (this.getStorage().length) {
      setTimeout(() => handler(this.getStorage()), 0)
    } else {
      this.processRequest(
        this.dataService.readRequest(LoadsService.SERVICE_DATA_TYPE, DataService.ENTITY_COLLECTION, null),
        (response: Data<Array<LoadsEntryFullData>>) => {
          this.setStorage(response.data)
          handler(response.data)
        }
      )
    }
  }
  readLoadsSummary(handler: Function): void {
    this.processRequest(
      this.dataService.readRequest(LoadsService.SERVICE_DATA_TYPE, DataService.ENTITY_SUMMARY, null),
      (response: Data<LoadsSummary>) => {
        handler(response.data)
      }
    )
  }

  getFilteredLoadsList(filter: FilterLoadsFullData): Array<LoadsEntryFullData> {
    return (this.getStorage() as Array<LoadsEntryFullData>).filter((entry: LoadsEntryFullData) => {
      let checkStack: Array<boolean> = []

      Object.keys(filter).forEach(key => {
        if (filter[key] || typeof filter[key] === 'boolean') {
          switch (key) {
            case 'id':
              checkStack.push(filter[key].toLowerCase() === entry[key].toLowerCase().substring(0, filter[key].length))
              break;

            case 'formedAfter':
              checkStack.push((filter[key] as Date).getTime() < parseInt(entry.formed))
              break;

            case 'formedBefore':
              // Make 23:59:59.999 of the given date to include it in filter scope
              checkStack.push(((filter[key] as Date).getTime() + 24 * 60 * 60 * 1000 - 1) > parseInt(entry.formed))
              break;

            case 'fromDepartment':
            case 'toDepartment':
            case 'service':
            case 'packaging':
              checkStack.push(filter[key] === LoadsFilterService.FILTER_ANY_OPTION_ID || filter[key] === entry[key].id)
              break;

            case 'status0':
            case 'status1':
              let statusId: string

              if (filter['status0'] && filter['status1']) {
                checkStack.push(true)
              } else {
                statusId = key.split('status').join('')
                checkStack.push(filter[key] && entry.status.id === statusId || !filter[key] && entry.status.id !== statusId)
              }
              break;
          }
        }
      })

      return checkStack.every(check => check)
    })
  }
  getLoadsIds(): Array<string> {
    let loadsStack: Array<LoadsEntryFullData> = []
    let filterData: FilterLoadsFullData | null = this.loadsFilterService.getLastFilterQuery()

    if (filterData) {
      loadsStack = this.getFilteredLoadsList(filterData)
    } else {
      loadsStack = this.getStorage() as Array<LoadsEntryFullData>
    }

    return loadsStack.map((entity: LoadsEntryFullData) => entity.id)
  }

}
