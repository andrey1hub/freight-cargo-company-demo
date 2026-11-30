import { AbstractRequest } from './abstract-request';
import { DatabaseService } from './database.service';
import { DbEntryData, DbRequest } from './models';

export class DeleteRequest extends AbstractRequest {

  constructor(private dbService: DatabaseService) {
    super()
  }

  getProcessorName(requestData: DbRequest<DbEntryData>): string {
    return 'deleteRow'
  }

  deleteRow(requestData: DbRequest<DbEntryData>): boolean {
    let parsed: Array<DbEntryData> | null = this.dbService.readParsedDBTable(requestData.type)

    parsed = parsed?.filter((item: DbEntryData) => item.id !== requestData.data?.id) || []
    this.dbService.updateDBTable(requestData.type, JSON.stringify(parsed))
    return true
  }

}
