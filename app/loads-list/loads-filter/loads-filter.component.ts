import { Component, OnInit, ChangeDetectionStrategy, output, signal, inject } from '@angular/core';
import { NgStyle } from '@angular/common';
import { UntypedFormGroup } from '@angular/forms';
import { auditTime } from 'rxjs/operators';

import { UtilityService } from '@app/services/utility.service';
import { loadsFilterData } from '@app/data/loads-filter';
import { FormItemInputTextData } from '@app/models/form-item-input-text-data.system';
import { FormItemSelectData } from '@app/models/form-item-select-data.system';
import { FormItemDatepickerData } from '@app/models/form-item-datepicker-data.system';
import { options } from '@app/data/options';
import { OptionsData } from '@app/models/options-data.system';
import { OptionsEntryData } from '@app/models/options-entry-data.public';
import { ItemFormControl } from '@app/models/item-form-control.system';
import { FilterLoadsFullData } from '@app/models/filter-loads-full-data.public';
import { FilterControls } from '@app/models/filter-controls.system';
import { SettingsListData } from '@app/models/settings-list-data.public';
import { SettingsService } from '@app/services/settings.service';
import { LoadsFilterService } from '@app/services/loads-filter.service';
import { FormItemCheckboxData } from '@app/models/form-item-checkbox-data.system';
import { ItemCheckboxComponent } from '@app/items/item-checkbox/item-checkbox.component';
import { ItemInputTextComponent } from '@app/items/item-input-text/item-input-text.component';
import { ItemDatepickerComponent } from '@app/items/item-datepicker/item-datepicker.component';
import { ItemSelectComponent } from '@app/items/item-select/item-select.component';

@Component({
  imports: [
    NgStyle,
    ItemCheckboxComponent,
    ItemInputTextComponent,
    ItemDatepickerComponent,
    ItemSelectComponent
  ],
  selector: 'app-loads-filter',
  templateUrl: './loads-filter.component.html',
  styleUrls: ['./loads-filter.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager
})
export class LoadsFilterComponent implements OnInit {
  private settingsService: SettingsService = inject(SettingsService)
  private loadsFilterService: LoadsFilterService = inject(LoadsFilterService)

  /**
   * TODO: Highlight applied filters
   * TODO: Disable 'clear filter' button if filter has default value
   */
  public filterSignal = output<FilterLoadsFullData>()

  protected readonly filterControls: FilterControls = UtilityService.uniqueCopy(loadsFilterData.filterControls)
  protected readonly idFieldData: FormItemInputTextData = UtilityService.uniqueCopy(loadsFilterData.id)
  protected readonly formedFieldData: FormItemDatepickerData = UtilityService.uniqueCopy(loadsFilterData.formed)
  protected readonly selectFieldsData: Array<FormItemSelectData> = UtilityService.uniqueCopy(loadsFilterData.selects)
  protected readonly checkboxFieldsData: Array<FormItemCheckboxData> = UtilityService.uniqueCopy(loadsFilterData.checkboxes)
  protected readonly selectOptions: OptionsData = this.getOptionsWithOptionAny(UtilityService.uniqueCopy(options))

  private form = new UntypedFormGroup({})
  private filterData: FilterLoadsFullData = LoadsFilterService.FILTER_DEFAULT_VALUE
  private savedFilterData: FilterLoadsFullData | null = null
  private settings: SettingsListData | undefined
  protected showFilter = signal(false)

  private getOptionsWithOptionAny(options: OptionsData): OptionsData {
    let optionsData: any = {}

    Object.keys(options).forEach(key => {
      let stack: Array<OptionsEntryData> = options[key]

      stack.unshift({ id: LoadsFilterService.FILTER_ANY_OPTION_ID, title: LoadsFilterService.FILTER_ANY_OPTION_TITLE })
      optionsData[key] = stack
    })

    return optionsData
  }

  constructor() { }

  ngOnInit(): void {
    this.settingsService.readSettings((settingsData: SettingsListData) => {
      this.settings = settingsData
      this.showFilter.set(this.settings.showLoadsFilter)

      if (this.settings.keepFilterQuery) {
        this.savedFilterData = this.loadsFilterService.getLastFilterQuery()
      }

      this.form.setValue(this.savedFilterData ? this.savedFilterData : this.filterData)
    })

    this.form.valueChanges.pipe(auditTime(LoadsFilterService.FILTER_AUDIT_TIME)).subscribe({
      next: (data: FilterLoadsFullData) => {
        let validFilter: boolean = Object.keys(data).every(key => this.form.controls[key].valid)

        if (
          validFilter &&
          this.showFilter() &&
          JSON.stringify(data) !== JSON.stringify(this.filterData)
        ) {
          this.filterData = data
          this.filterSignal.emit(data)
          if (this.settings?.keepFilterQuery) this.loadsFilterService.saveFilterQuery(data)
        }
      }
    })
  }
  addFormControl(control: ItemFormControl) {
    this.form.addControl(control.name, control.instance)
  }
  onShowToggle(): void {
    this.showFilter.update(showFilter => !showFilter)
    if (this.showFilter()) this.form.setValue(this.filterData ? this.filterData : this.savedFilterData ? this.savedFilterData : LoadsFilterService.FILTER_DEFAULT_VALUE)
  }
  onClearFilter(): void {
    this.form.setValue(LoadsFilterService.FILTER_DEFAULT_VALUE)
  }

}
