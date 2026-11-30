import { Service, inject } from '@angular/core';
import { DOCUMENT } from '@angular/common';

import { DbSchema, DbDump, DbEntryData } from './models';
import { databasePatches } from './database-patches';

@Service()
export class DatabaseService {
  public static DB_REVISION: number = 3
  public static DB_SCHEMA: DbSchema = {
    settings: ['id', 'property', 'modifier', 'stackId', 'value'],
    loads: ['id', 'status', 'formed', 'declaredCost', 'fromDepartment', 'height', 'length', 'packaging', 'service', 'toDepartment', 'weight', 'width']
  }
  public static checkDbSchema(dbDump: DbDump): boolean {
    let passed: boolean | undefined

    Object.keys(DatabaseService.DB_SCHEMA).forEach(key => {
      if (passed !== false) {
        let table: Array<DbEntryData> = dbDump[key]

        if (table) {
          passed = table.every(entry => {
            return Object.keys(entry).every(entryKey => {
              return DatabaseService.DB_SCHEMA[key].findIndex((schemaKey: string) => entryKey === schemaKey) >= 0 && typeof entry[entryKey] === 'string'
            })
          })
        }
      }
    })

    return !!passed
  }

  private validDbRevisions: Array<number> = [1, 2, 3]
  private db: Storage = ((inject(DOCUMENT) as Document).defaultView || window as Window).localStorage

  constructor() { }

  readDBTable(name: string): string | null {
    return this.db.getItem(name)
  }
  readParsedDBTable(name: string): Array<DbEntryData> | null {
    let raw: string = this.readDBTable(name) || ''
    let parsed: Array<DbEntryData>

    if (name === 'DB_REVISION') return null
    if (raw) {
      parsed = JSON.parse(raw)
    } else {
      parsed = []
    }

    return parsed
  }
  updateDBTable(name: string, stringified: string): void {
    this.db.setItem(name, stringified)
  }
  checkAndPatchDb(): void {
    let dbRev: number = parseInt(this.readDBTable('DB_REVISION') || '')

    if (!dbRev) {
      this.patchDb(1)
    } else if (this.validDbRevisions.includes(dbRev) && dbRev !== DatabaseService.DB_REVISION) {
      this.patchDb(dbRev)
    }
  }
  patchDb(revision: number): void {
    let patchFnName: string = 'patchDbRev_' + revision
    databasePatches[patchFnName] && typeof databasePatches[patchFnName] === 'function' && databasePatches[patchFnName](this)
    this.updateDBTable('DB_REVISION', '' + DatabaseService.DB_REVISION)
  }

}
