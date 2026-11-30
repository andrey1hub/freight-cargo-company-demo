import { Component, OnInit, ChangeDetectionStrategy, signal, inject } from '@angular/core';
import { NgStyle } from '@angular/common';
import { ReactiveFormsModule, UntypedFormControl, UntypedFormGroup, Validators } from '@angular/forms';

import { SettingsService } from '@app/services/settings.service';
import { UtilityService } from '@app/services/utility.service';
import { ItemFormControl } from '@app/models/item-form-control.system';
import { options } from '@app/data/options';
import { OptionsData } from '@app/models/options-data.system';
import { SettingsListData } from '@app/models/settings-list-data.public';
import { SettingsListIds } from '@app/models/settings-list-ids.system';
import { settingsForm } from '@app/data/settings-form';
import { FormItemSelectData } from '@app/models/form-item-select-data.system';
import { SettingsEntryData } from '@app/models/settings-entry-data.public';
import { ItemSelectComponent } from '@app/items/item-select/item-select.component';
import { ItemCheckboxComponent } from '@app/items/item-checkbox/item-checkbox.component';
import { ItemRangeComponent } from '@app/items/item-range/item-range.component';

@Component({
  imports: [
    NgStyle,
    ReactiveFormsModule,
    ItemSelectComponent,
    ItemCheckboxComponent,
    ItemRangeComponent
  ],
  selector: 'app-settings',
  templateUrl: './settings.component.html',
  styleUrls: ['./settings.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager
})
export class SettingsComponent implements OnInit {
  private settingsService: SettingsService = inject(SettingsService)

  protected staticData = UtilityService.uniqueCopy(settingsForm.static)
  protected groupLoads = UtilityService.uniqueCopy(settingsForm.groupLoads)
  protected groupLoadsFilter = UtilityService.uniqueCopy(settingsForm.groupLoadsFilter)
  protected selectsData: Array<FormItemSelectData> = UtilityService.uniqueCopy(settingsForm.selects)
  protected settings = signal<SettingsListData | undefined>(undefined)
  protected options: OptionsData = UtilityService.uniqueCopy(options)
  protected form: UntypedFormGroup = new UntypedFormGroup({ validityControl: new UntypedFormControl('', Validators.required) })
  protected showSuccessSavedMsg = signal(false)
  protected showSuccessSetupMsg = signal(false)

  constructor() { }

  ngOnInit(): void {
    this.settingsService.readSettings(
      (settingsData: SettingsListData) => {
        this.settings.set(settingsData)

        this.form.setValue({
          validityControl: 'done',
          currentDepartment: settingsData.currentDepartment.id,
          unitsSystem: settingsData.unitsSystem.id,
          showLoadsFilter: settingsData.showLoadsFilter,
          keepFilterQuery: settingsData.keepFilterQuery,
          keepFilterHistory: settingsData.keepFilterHistory,
          loadsNavButtons: settingsData.loadsNavButtons,
          loadsNavHotkeys: settingsData.loadsNavHotkeys
        })
        this.form.removeControl('validityControl')

        if (!settingsData.firstRunOfApp) {
          this.form.controls['currentDepartment'].disable()
          this.form.controls['unitsSystem'].disable()
        }
      }
    )
  }
  addFormControl(control: ItemFormControl) {
    this.form.addControl(control.name, control.instance)
  }
  onFormSubmit() {
    let raw: SettingsListIds = this.form.getRawValue()

    this.showSuccessSavedMsg.set(false)
    this.showSuccessSetupMsg.set(false)

    const settings = this.settings()!
    if (settings.firstRunOfApp) {
      this.settingsService.createSettings(
        (response: SettingsListData) => {
          this.showSuccessSetupMsg.set(true)
          this.settings.set(response)

          this.settingsService.triggerUpdate()

          if (!response.firstRunOfApp) {
            this.form.controls['currentDepartment'].disable()
            this.form.controls['unitsSystem'].disable()
          }
        },
        {
          stack: settings.firstRunOfApp as Array<SettingsEntryData>,
          values: raw
        }
      )
    } else {
      this.settingsService.updateSettings(
        () => {
          this.showSuccessSavedMsg.set(true)
        },
        raw
      )
    }
  }

}
