import { Service, inject } from '@angular/core';
import { Subscriber } from 'rxjs';

import { DbData, DbEntryData, DbSettingsEntryData, DbRequest, DbRequestCommandData, DbResponseLoadsEntryData, DbResponseLoadsSummaryData } from './models';
import { DatabaseService } from './database.service';
import { ExeccommRequest } from './execcomm-request';
import { CreateRequest } from './create-request';
import { ReadRequest } from './read-request';
import { UpdateRequest } from './update-request';
import { DeleteRequest } from './delete-request';
import { AbstractRequest } from './abstract-request';

@Service()
export class DatabaseApiService {
  private dbService: DatabaseService = inject(DatabaseService)

  /**
   * TODO: Finish and enable checking of requests
   */
  private static CHECK_REQUEST: { [type: string]: { [entity: string]: { [action: string]: boolean } } } = {
    'loads': {
      'collection': { 'read': true },
      'entry': { 'create': true, 'read': true, 'update': true, 'delete': true },
      'summary': { 'read': true }
    },
    'settings': {
      'collection': { 'read': true }
    }
  }
  private static checkRequest(type: string, entity: string, action: string): boolean {
    return DatabaseApiService.CHECK_REQUEST[type]?.[entity]?.[action] || true // turned off
  }

  constructor() { }

  dbApiRequest(
    subscriber: Subscriber<DbData<DbResponseLoadsEntryData | Array<DbEntryData> | DbResponseLoadsSummaryData> | Array<string> | string | boolean>,
    requestData: DbRequest<DbEntryData | Array<DbSettingsEntryData> | DbRequestCommandData | null>
  ): void {
    let action: Function

    this.dbService.checkAndPatchDb()

    switch (
      DatabaseApiService.checkRequest(requestData.type, requestData.entity, requestData.action) && requestData.action
      || 'UNKNOWN_ACTION' // turned off
    ) {
      /**
       * TODO: Execute commands through read request (GET or QUERY of HTTP)
       */
      case AbstractRequest.ACTION_EXECCOMM:
        action = () => (new ExeccommRequest(this.dbService)).process(requestData)
        break;

      case AbstractRequest.ACTION_CREATE:
        action = () => (new CreateRequest(this.dbService)).process(requestData)
        break;

      case AbstractRequest.ACTION_READ:
        action = () => (new ReadRequest(this.dbService)).process(requestData)
        break;

      case AbstractRequest.ACTION_UPDATE:
        action = () => (new UpdateRequest(this.dbService)).process(requestData)
        break;

      case AbstractRequest.ACTION_DELETE:
        action = () => (new DeleteRequest(this.dbService)).process(requestData)
        break;

      default:
        action = () => {
          // console.log(`DatabaseApiService: Unknown action "${requestData.action}" for type "${requestData.type}" and entity "${requestData.entity}".`)
          return null
        }
        break;
    }
    setTimeout(() => {
      subscriber.next(JSON.stringify(action()))
      subscriber.complete()
    }, 0)
  }
}
