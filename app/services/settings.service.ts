import { Service, inject, signal } from '@angular/core';
import { Router } from '@angular/router';

import { DataService } from './data.service';
import { AbstractStorageService } from './abstract-storage.service';
import { UtilityService } from './utility.service';
import { SettingsListIds } from '@app/models/settings-list-ids.system';
import { SettingsEntryData } from '@app/models/settings-entry-data.public';
import { options } from '@app/data/options';
import { OptionsEntryData } from '@app/models/options-entry-data.public';
import { SettingsListData } from '@app/models/settings-list-data.public';
import { Data } from '@app/models/data.public';
import { SettingsRawData } from '@app/models/settings-raw-data.system';

@Service()
export class SettingsService extends AbstractStorageService {
  public static SERVICE_DATA_TYPE: string = 'settings'

  private router: Router = inject(Router)
  private dataService: DataService = inject(DataService)

  private updateTrigger = signal<number>(0);
  public readonly updateSignal = this.updateTrigger.asReadonly();

  /**
   * TODO: Convert db entries to settings in DatabaseApiService
   */
  private convertDbEntriesToSettings(data: Array<SettingsEntryData>): SettingsListData {
    let settingsListData: any = {}

    data = UtilityService.uniqueCopy(data)
    data.forEach(setting => {
      let settingData!: OptionsEntryData | boolean | string | number

      switch (setting.modifier) {
        case 'select':
          settingData = {
            id: setting.value as string,
            title: UtilityService.uniqueCopy(options)[setting.stackId].find((item: OptionsEntryData) => item.id === setting.value).title
          }
          break;

        case 'checkbox':
          settingData = !!parseInt(setting.value as string)
          break;

        case 'range':
          settingData = parseInt(setting.value as string)
          break;

        case 'text':
          settingData = setting.value
          break;

        default:
          break;
      }
      settingsListData[setting.property] = settingData
    })

    return settingsListData
  }

  /**
   * TODO: Convert settings to db entries in DatabaseApiService
   */
  private convertSettingsToDbEntries(values: SettingsListIds, stack: Array<SettingsEntryData>): Array<SettingsEntryData> {
    let collection: Array<SettingsEntryData> = []

    stack = UtilityService.uniqueCopy(stack)
    Object.keys(values).forEach(key => {
      let setting: SettingsEntryData | undefined = stack.find(item => item.property === key)

      if (setting) {
        if (setting.modifier === 'checkbox') {
          setting.value = values[key] ? '1' : '0'
        } else {
          setting.value = values[key]
        }

        collection.push(setting)
      }
    })
    return collection
  }

  constructor() {
    super()
  }

  createSettings(handler: Function, data: SettingsRawData): void {
    let collection: Array<SettingsEntryData> = this.convertSettingsToDbEntries(data.values, data.stack)

    this.processRequest(
      this.dataService.createRequest(SettingsService.SERVICE_DATA_TYPE, DataService.ENTITY_COLLECTION, collection),
      (ids: Array<string>) => {
        ids.forEach((id, index) => {
          collection[index].id = id
        })
        this.setStorage(collection)
        handler(this.convertDbEntriesToSettings(collection))
      }
    )
  }
  readSettings(handler: Function): void {
    if (this.getStorage().length) {
      setTimeout(() => handler(this.convertDbEntriesToSettings(this.getStorage() as Array<SettingsEntryData>)), 0)
    } else {
      this.processRequest(
        this.dataService.readRequest(SettingsService.SERVICE_DATA_TYPE, DataService.ENTITY_COLLECTION, null),
        (response: Data<Array<SettingsEntryData>>) => {
          let settingsData: SettingsListData = this.convertDbEntriesToSettings(response.data)

          /**
           * TODO: Redirect first run of app to system page by canActivate funcationality of Router
           */
          if (settingsData.firstRunOfApp) {
            this.router.navigate(['system'])
            settingsData.firstRunOfApp = UtilityService.uniqueCopy(response.data)
          } else {
            this.setStorage(response.data)
          }
          handler(settingsData)
        }
      )
    }
  }
  updateSettings(handler: Function, data: SettingsListIds): void {
    let collection: Array<SettingsEntryData> = this.convertSettingsToDbEntries(data, this.getStorage() as Array<SettingsEntryData>)

    this.processRequest(
      this.dataService.updateRequest(SettingsService.SERVICE_DATA_TYPE, DataService.ENTITY_COLLECTION, collection),
      (response: Array<string>) => {
        this.setStorage(collection)
        handler(response)
      }
    )
  }

  clearSettings(): void {
    this.setStorageEmpty()
    this.router.navigate(['system'])
  }

  triggerUpdate(): void {
    this.updateTrigger.update(v => v + 1)
  }
}
