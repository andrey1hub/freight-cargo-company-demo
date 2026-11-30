import { OptionsEntryData } from './options-entry-data.public';

export interface OptionsData {
  [key: string]: Array<OptionsEntryData>
  unitsSystems: Array<OptionsEntryData>
  departments: Array<OptionsEntryData>
  services: Array<OptionsEntryData>
  packagings: Array<OptionsEntryData>
  statuses: Array<OptionsEntryData>
}
