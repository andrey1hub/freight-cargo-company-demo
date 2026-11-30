import { Service, inject } from '@angular/core';
import { Observable } from 'rxjs';

import { DatabaseApiService } from '@app/database-api-service/database-api.service';
import { EntryData } from '@app/models/entry-data.public';
import { LoadsEntryData } from '@app/models/loads-entry-data.public';
import { SettingsEntryData } from '@app/models/settings-entry-data.public';
import { Command } from '@app/models/command.public';
import { LoadsSummary } from '@app/models/loads-summary.public';
import { Data } from '@app/models/data.public';
import { LoadsEntryFullData } from '../models/loads-entry-full-data.public';

@Service()
export class DataService {
  private static DATA_ACTION_EXECCOMM: string = 'execcomm'

  private static DATA_ACTION_READ: string = 'read'
  private static DATA_ACTION_CREATE: string = 'create'
  private static DATA_ACTION_UPDATE: string = 'update'
  private static DATA_ACTION_DELETE: string = 'delete'

  public static ENTITY_SUMMARY: string = 'summary'
  public static ENTITY_COLLECTION: string = 'collection'
  public static ENTITY_ENTRY: string = 'entry'

  private databaseApiService: DatabaseApiService = inject(DatabaseApiService)

  constructor() { }

  execCommand(type: string, data: Command): Observable<boolean | string> {
    return new Observable(subscriber => this.databaseApiService.dbApiRequest(
      subscriber,
      {
        action: DataService.DATA_ACTION_EXECCOMM,
        entity: '',
        type,
        data
      }
    ))
  }

  createRequest(type: string, entity: string, data: LoadsEntryData | Array<SettingsEntryData>): Observable<string | Array<string>> {
    return new Observable(subscriber => this.databaseApiService.dbApiRequest(
      subscriber,
      {
        action: DataService.DATA_ACTION_CREATE,
        entity,
        type,
        data
      }
    ))
  }
  readRequest(type: string, entity: string, data: EntryData | null): Observable<Data<LoadsEntryFullData | Array<EntryData> | LoadsSummary>> {
    return new Observable(subscriber => this.databaseApiService.dbApiRequest(
      subscriber,
      {
        action: DataService.DATA_ACTION_READ,
        type,
        entity,
        data
      }
    ))
  }
  updateRequest(type: string, entity: string, data: LoadsEntryData | Array<SettingsEntryData>): Observable<string | Array<string>> {
    return new Observable(subscriber => this.databaseApiService.dbApiRequest(
      subscriber,
      {
        action: DataService.DATA_ACTION_UPDATE,
        type,
        entity,
        data
      }
    ))
  }
  deleteRequest(type: string, data: EntryData): Observable<boolean> {
    return new Observable(subscriber => this.databaseApiService.dbApiRequest(
      subscriber,
      {
        action: DataService.DATA_ACTION_DELETE,
        type,
        entity: DataService.ENTITY_ENTRY,
        data
      }
    ))
  }
}
