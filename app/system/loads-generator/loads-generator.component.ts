import { Component, ChangeDetectionStrategy, signal, inject, OnInit } from '@angular/core';
import { ReactiveFormsModule, UntypedFormGroup } from '@angular/forms';
import { Router } from '@angular/router';

import { loadsgenForm } from '@app/data/loadsgen-form';
import { LoadsService } from '@app/services/loads.service';
import { CommandService } from '@app/services/command.service';
import { SettingsService } from '@app/services/settings.service';
import { FormItemDatepickerData } from '@app/models/form-item-datepicker-data.system';
import { FormItemInputTextData } from '@app/models/form-item-input-text-data.system';
import { ItemFormControl } from '@app/models/item-form-control.system';
import { UtilityService } from '@app/services/utility.service';
import { ItemDatepickerComponent } from '@app/items/item-datepicker/item-datepicker.component';
import { ItemInputTextComponent } from '@app/items/item-input-text/item-input-text.component';
import { SettingsListData } from '@app/models/settings-list-data.public';

@Component({
  imports: [
    ReactiveFormsModule,
    ItemDatepickerComponent,
    ItemInputTextComponent
  ],
  selector: 'app-loads-generator',
  templateUrl: './loads-generator.component.html',
  styleUrls: ['./loads-generator.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager
})
export class LoadsGeneratorComponent implements OnInit {
  private settingsService: SettingsService = inject(SettingsService)
  private commandService: CommandService = inject(CommandService)
  private loadsService: LoadsService = inject(LoadsService)
  private router: Router = inject(Router)

  protected staticData = UtilityService.uniqueCopy(loadsgenForm.static)
  protected formedSpan: FormItemDatepickerData = UtilityService.uniqueCopy(loadsgenForm.formedSpan)
  protected inputsData: Array<FormItemInputTextData> = UtilityService.uniqueCopy(loadsgenForm.inputs)
  protected settings = signal<SettingsListData | undefined>(undefined)
  protected form = new UntypedFormGroup({})

  constructor() { }

  ngOnInit(): void {
    this.settingsService.readSettings(
      (settingsData: SettingsListData) => {
        this.settings.set(settingsData)
      }
    )
  }

  addFormControl(control: ItemFormControl) {
    this.form.addControl(control.name, control.instance)
  }
  onFormSubmit(): void {
    this.commandService.execCommand(
      (isGenerated: boolean) => {
        if (isGenerated) {
          this.loadsService.setStorageEmpty()
          this.router.navigate(['loads'])
        }
      },
      LoadsService.SERVICE_DATA_TYPE,
      {
        command: CommandService.COMMAND_GENERATE,
        options: this.form.getRawValue()
      }
    )
  }

}
