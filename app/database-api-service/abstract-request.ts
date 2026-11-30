import { DbEntryData, DbRequest, DbRequestCommandData, DbData, DbResponseLoadsSummaryData, DbSettingsEntryData, DbResponseLoadsEntryData } from './models';

export abstract class AbstractRequest {
  [key: string]: any
  public static ACTION_EXECCOMM: string = 'execcomm'
  public static ACTION_CREATE: string = 'create'
  public static ACTION_READ: string = 'read'
  public static ACTION_UPDATE: string = 'update'
  public static ACTION_DELETE: string = 'delete'

  public static uniqueCopy(data: any): any {
    return data && JSON.parse(JSON.stringify(data))
  }
  public static uniqueIdGenerator(): string {
    let letters: Array<string> = [
      'a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i', 'j', 'k', 'l', 'm', 'n', 'o', 'p', 'q', 'r', 's', 't', 'u', 'v', 'w', 'x', 'y', 'z',
      'A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L', 'M', 'N', 'O', 'P', 'Q', 'R', 'S', 'T', 'U', 'V', 'W', 'X', 'Y', 'Z'
    ]
    let uid: string = ''
    for (let i = 1; i <= 10; i++) {
      uid = uid.concat(AbstractRequest.randomItemOfStackPicker(letters))
    }
    return uid
  }
  public static randomItemOfStackPicker(stack: Array<any> | number): any {
    return typeof stack === 'number' ? Math.floor(Math.random() * stack) + 1 : stack.length && stack[Math.floor(Math.random() * stack.length)]
  }

  constructor() { }

  abstract getProcessorName(requestData: DbRequest<DbEntryData | Array<DbEntryData> | DbRequestCommandData | null>): string | null

  process(requestData: DbRequest<DbEntryData | Array<DbSettingsEntryData> | DbRequestCommandData | null>): DbData<DbResponseLoadsEntryData | Array<DbEntryData> | DbResponseLoadsSummaryData> | Array<string> | string | boolean {
    let processorName: string = this.getProcessorName(requestData) || ''
    return processorName && this[processorName] && typeof this[processorName] === 'function' && this[processorName](requestData)
  }

}
