import { EntryData } from './entry-data.public';
import { OptionsEntryData } from './options-entry-data.public';

export interface LoadsEntryFullData extends EntryData {
  fromDepartment: OptionsEntryData
  packaging: OptionsEntryData
  service: OptionsEntryData
  toDepartment: OptionsEntryData
  status: OptionsEntryData
  formed: string
  length?: string
  width?: string
  height?: string
  weight?: string
  declaredCost?: string
}
