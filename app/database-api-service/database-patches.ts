import { DatabaseService } from './database.service';

export const databasePatches: { [key: string]: (dbService: DatabaseService) => void } = {
  patchDbRev_1: (dbService: DatabaseService): void => {
    let settings = dbService.readParsedDBTable('settings')
    let loads = dbService.readParsedDBTable('loads')

      if (settings?.length) {
        dbService.updateDBTable('settings', '')
      }
      if (loads?.length) {
        dbService.updateDBTable('loads', '')
      }
  },
  patchDbRev_2: (dbService: DatabaseService): void => {
    databasePatches['patchDbRev_1'](dbService)
  },
  patchDbRev_3: (dbService: DatabaseService): void => {
    databasePatches['patchDbRev_2'](dbService)

    let options = dbService.readParsedDBTable('options')

    if (options?.length) {
      dbService.updateDBTable('options', '')
    }
  }
}
