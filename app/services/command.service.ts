import { Service, inject } from '@angular/core';

import { AbstractStorageService } from './abstract-storage.service';
import { DataService } from './data.service';
import { Command } from '@app/models/command.public';

@Service()
export class CommandService extends AbstractStorageService {
  public static DATA_TYPE_DB: string = 'db'
  public static DATA_TYPE_STRING: string = 'string'

  public static COMMAND_GENERATE: string = 'generate'
  public static COMMAND_DUMP: string = 'dump'
  public static COMMAND_RESTORE: string = 'restore'
  public static COMMAND_RESET: string = 'reset'

  private dataService: DataService = inject(DataService)

  constructor() {
    super()
  }

  execCommand(handler: Function, type: string, data: Command): void {
    this.processRequest(
      this.dataService.execCommand(type, data),
      handler
    )
  }

}
