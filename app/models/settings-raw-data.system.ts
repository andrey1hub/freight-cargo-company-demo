import { SettingsListIds } from './settings-list-ids.system';
import { SettingsEntryData } from './settings-entry-data.public';

export interface SettingsRawData {
  stack: Array<SettingsEntryData>
  values: SettingsListIds
}
