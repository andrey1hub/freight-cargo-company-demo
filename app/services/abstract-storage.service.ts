import { Service } from '@angular/core';
import { Observable, Subscription } from 'rxjs';

import { UtilityService } from './utility.service';
import { LoadsEntryFullData } from '@app/models/loads-entry-full-data.public';
import { SettingsEntryData } from '@app/models/settings-entry-data.public';
import { FilterLoadsFullData } from '@app/models/filter-loads-full-data.public';

@Service()
export abstract class AbstractStorageService {
  private storage: Array<LoadsEntryFullData | SettingsEntryData | FilterLoadsFullData> = []

  constructor() { }

  /**
   * TODO: Define certain types of data accepted for request parameter observable
   */
  protected processRequest(request: Observable<any>, handler: Function): void {
    let subscription: Subscription = request.subscribe({
      next(data) {
        handler(JSON.parse(data))
      },
      complete() {
        subscription.unsubscribe()
      }
    })
  }
  protected getStorage(): Array<LoadsEntryFullData | SettingsEntryData | FilterLoadsFullData> {
    return UtilityService.uniqueCopy(this.storage)
  }
  protected setStorage(data: Array<LoadsEntryFullData | SettingsEntryData | FilterLoadsFullData>): void {
    this.storage = UtilityService.uniqueCopy(data)
  }

  public setStorageEmpty(): void {
    this.setStorage([])
  }

}
