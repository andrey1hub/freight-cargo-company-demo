import { Component, OnInit, ChangeDetectionStrategy, inject, signal } from '@angular/core';

import { LoadsService } from '@app/services/loads.service';
import { SettingsService } from '@app/services/settings.service';
import { UtilityService } from '@app/services/utility.service';
import { MainData } from '@app/models/main-data.system';
import { mainItemsData } from '@app/data/main-items';
import { MainItemTextData } from '@app/models/main-item-text-data.system';
import { MainItemTableData } from '@app/models/main-item-table-data.system';
import { options } from '@app/data/options';
import { LoadsSummary } from '@app/models/loads-summary.public';
import { SettingsListData } from '@app/models/settings-list-data.public';
import { OptionsData } from '@app/models/options-data.system';
import { appData } from '@app/data/app-data';
import { MainItemComponent } from './main-item/main-item.component';
import { MainItemTableComponent } from './main-item-table/main-item-table.component';
import { TitlePipe } from '@app/pipes/title.pipe';

@Component({
  imports: [
    MainItemComponent,
    MainItemTableComponent,
    TitlePipe
  ],
  selector: 'app-main',
  templateUrl: './main.component.html',
  styleUrls: ['./main.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager
})
export class MainComponent implements OnInit {
  private settingsService: SettingsService = inject(SettingsService)
  private loadsService: LoadsService = inject(LoadsService)

  protected mainData = signal<Partial<MainData>>({})
  protected unitsData = UtilityService.uniqueCopy(appData.units)
  protected staticData = mainItemsData.static
  protected mainTextItemsData: Array<Array<MainItemTextData>> = UtilityService.uniqueCopy(mainItemsData.text)
  protected mainTablesItemsData: Array<MainItemTableData> = UtilityService.uniqueCopy(mainItemsData.tables)
  private optionsData: OptionsData = UtilityService.uniqueCopy(options)

  constructor() { }

  ngOnInit(): void {
    this.settingsService.readSettings(
      (settingsData: SettingsListData) => {
        this.mainData.update(data => ({ ...data, ...this.optionsData, ...settingsData }))
      }
    )

    this.loadsService.readLoadsSummary((summaryData: LoadsSummary) => {
      if (this.mainData().unitsSystem?.id === 'cmkg') {
        // Convert cm3 => m3
        summaryData.totalVolume = summaryData.totalVolume / 1000000
      } else if (this.mainData().unitsSystem?.id === 'inlb') {
        // Convert in3 => ft3
        summaryData.totalVolume = summaryData.totalVolume / 1728
      }

      summaryData.totalVolume = parseFloat(summaryData.totalVolume.toFixed(2))

      this.mainData.update(data => ({ ...data, ...summaryData }))
    })
  }

}
