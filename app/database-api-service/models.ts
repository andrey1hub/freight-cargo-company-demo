/* COMMON */
export interface DbData<T> {
  data: T | null
}
export interface DbOptionsData {
  unitsSystems: Array<DbOptionData>
  departments: Array<DbOptionData>
  services: Array<DbOptionData>
  packagings: Array<DbOptionData>
  statuses: Array<DbOptionData>
}
export interface DbOptionData {
  id: string
  title: string
}

/* SORT HANDLERS */
export interface DbSortHandlers {
  [key: string]: (first: any, second: any) => number
  formed: (first: any, second: any) => number
}
/* DB DATA */
export interface DbSchema {
  [key: string]: Array<string>
  settings: Array<string>
  loads: Array<string>
}
export interface DbDump {
  [key: string]: Array<DbSettingsEntryData | DbLoadsEntryData>
  settings: Array<DbSettingsEntryData>
  loads: Array<DbLoadsEntryData>
}
export interface DbEntryData {
  [key: string]: string | boolean | DbOptionData | undefined
  id: string
}
export interface DbLoadsEntryData extends DbEntryData {
  status: string
  formed: string
  declaredCost: string
  fromDepartment: string
  height: string
  length: string
  packaging: string
  service: string
  toDepartment: string
  weight: string
  width: string
}
export interface DbSettingsEntryData extends DbEntryData {
  property: string
  modifier: string
  stackId: string
  value: string | boolean
}
/* REQUEST */
export interface DbRequest<T> extends DbData<T> {
  action: string
  type: string
  entity: string
}
export interface DbRequestCommandData {
  command: string
  options: DbRequestCommandOptions
}
export interface DbRequestCommandOptions {
  formedSpanStart: Date | null
  formedSpanEnd: Date | null
  quantity: number
  dbIdPrefix: string
  dump: string
}
/* RESPONSE */
/* entry */
export interface DbResponseLoadsEntryData extends DbEntryData {
  formed: string
  status: string | DbOptionData
  fromDepartment: string | DbOptionData
  packaging: string | DbOptionData
  service: string | DbOptionData
  toDepartment: string | DbOptionData
  declaredCost?: string
  height?: string
  length?: string
  weight?: string
  width?: string
}
/* summary */
export interface DbResponseLoadsSummaryData {
  totalRecords: number
  totalInStorage: number
  totalWeight: number
  totalVolume: number
  totalByDepartment: any
  totalByService: any
  totalByPackaging: any
}
