import { OptionsEntryData } from './options-entry-data.public';
import { SettingsEntryData } from './settings-entry-data.public';

export interface SettingsListData {
  currentDepartment: OptionsEntryData
  unitsSystem: OptionsEntryData
  loadsNavHotkeys: boolean
  keepFilterQuery: boolean
  keepFilterHistory: boolean
  loadsNavButtons: boolean
  showLoadsFilter: boolean
  firstRunOfApp?: Array<SettingsEntryData> | string
}
