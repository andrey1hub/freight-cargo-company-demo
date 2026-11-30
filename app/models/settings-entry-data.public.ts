import { EntryData } from './entry-data.public';

export interface SettingsEntryData extends EntryData {
  property: string
  modifier: string
  stackId: string
  value: string | boolean
}
