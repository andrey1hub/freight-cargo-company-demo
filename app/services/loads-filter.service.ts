import { Service } from '@angular/core';

import { AbstractStorageService } from './abstract-storage.service';
import { FilterLoadsFullData } from '@app/models/filter-loads-full-data.public';

@Service()
export class LoadsFilterService extends AbstractStorageService {
  public static FILTER_AUDIT_TIME: number = 200
  public static FILTER_ANY_OPTION_ID: string = 'filter-any-option'
  public static FILTER_ANY_OPTION_TITLE: string = 'Any'
  public static FILTER_DEFAULT_VALUE: FilterLoadsFullData = {
    id: '',
    formedAfter: null,
    formedBefore: null,
    status0: true,
    status1: true,
    fromDepartment: LoadsFilterService.FILTER_ANY_OPTION_ID,
    toDepartment: LoadsFilterService.FILTER_ANY_OPTION_ID,
    service: LoadsFilterService.FILTER_ANY_OPTION_ID,
    packaging: LoadsFilterService.FILTER_ANY_OPTION_ID
  }

  private static HISTORY_MIN_SIZE: number = 1
  private static HISTORY_MAX_SIZE: number = 100

  /**
   * TODO: Get rid of or implement filtering history
   */
  private historySize: number = LoadsFilterService.HISTORY_MIN_SIZE
  private defaultQuery: boolean = false

  constructor() {
    super()
  }

  setHistorySize(size: number): void {
    if (size && size > 0 && size <= LoadsFilterService.HISTORY_MAX_SIZE) {
      this.historySize = size
    }
  }
  saveFilterQuery(data: FilterLoadsFullData): void {
    let history: Array<FilterLoadsFullData>

    /**
     * TODO: Implement a better way to check default query
     *       (Sort property's keys in alphabet order)
     */
    if (JSON.stringify(data) === JSON.stringify(LoadsFilterService.FILTER_DEFAULT_VALUE)) {
      this.defaultQuery = true
    } else {
      history = this.getFilterHistory()
      history.unshift(data)
      history = history.slice(0, this.historySize)
      this.setStorage(history)
      this.defaultQuery = false
    }
  }
  getFilterHistory(): Array<FilterLoadsFullData> {
    return this.getStorage() as Array<FilterLoadsFullData>
  }
  getFilterQuery(index: number): FilterLoadsFullData | null {
    let history: Array<FilterLoadsFullData> = this.getFilterHistory()
    return history.length && index >= 0 && index < history.length && this.storedDataToData(history[index]) || null
  }
  getLastFilterQuery(): FilterLoadsFullData | null {
    return !this.defaultQuery && this.getFilterQuery(0) || null
  }

  storedDataToData(data: FilterLoadsFullData): FilterLoadsFullData {
    if (typeof data.formedAfter === 'string') {
      data.formedAfter = new Date(data.formedAfter)
    }
    if (typeof data.formedBefore === 'string') {
      data.formedBefore = new Date(data.formedBefore)
    }
    return data
  }

}
