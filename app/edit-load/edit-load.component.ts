import { Component, OnInit, ChangeDetectionStrategy, signal, inject } from '@angular/core';
import { ReactiveFormsModule, UntypedFormControl, UntypedFormGroup, Validators } from '@angular/forms';
import { Router, ActivatedRoute, RouterLink } from '@angular/router';

import { SettingsService } from '@app/services/settings.service';
import { LoadsService } from '@app/services/loads.service';
import { UtilityService } from '@app/services/utility.service';
import { ItemFormControl } from '@app/models/item-form-control.system';
import { FormItemInputTextData } from '@app/models/form-item-input-text-data.system';
import { FormItemSelectData } from '@app/models/form-item-select-data.system';
import { editLoadFormData } from '@app/data/edit-load-form';
import { options } from '@app/data/options';
import { OptionsData } from '@app/models/options-data.system';
import { LoadsEntryData } from '@app/models/loads-entry-data.public';
import { SettingsListData } from '@app/models/settings-list-data.public';
import { LoadsEntryFullData } from '@app/models/loads-entry-full-data.public';
import { appData } from '@app/data/app-data';
import { UnitsSystems } from '@app/models/units.system';
import { ItemSelectComponent } from '@app/items/item-select/item-select.component';
import { ItemInputTextComponent } from '@app/items/item-input-text/item-input-text.component';
import { LoadsNavComponent } from '@app/loads-nav/loads-nav.component';

@Component({
  imports: [
    ReactiveFormsModule,
    RouterLink,
    ItemSelectComponent,
    ItemInputTextComponent,
    LoadsNavComponent
  ],
  selector: 'app-edit-load',
  templateUrl: './edit-load.component.html',
  styleUrls: ['./edit-load.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager
})
export class EditLoadComponent implements OnInit {
  private settingsService: SettingsService = inject(SettingsService)
  private loadsService: LoadsService = inject(LoadsService)
  private router: Router = inject(Router)
  private route: ActivatedRoute = inject(ActivatedRoute)

  protected loadId = signal('')
  private settings!: SettingsListData
  protected options: OptionsData = UtilityService.uniqueCopy(options)
  protected form!: UntypedFormGroup
  private departmentsSync: Array<UntypedFormControl> = []
  protected staticData = UtilityService.uniqueCopy(editLoadFormData.static)
  protected statusControlData: FormItemSelectData = UtilityService.uniqueCopy(editLoadFormData.status)
  protected selectControlsData: Array<Array<FormItemSelectData>> = UtilityService.uniqueCopy(editLoadFormData.selects)
  protected inputControlsData: Array<FormItemInputTextData> = UtilityService.uniqueCopy(editLoadFormData.inputs)
  private units: UnitsSystems = UtilityService.uniqueCopy(appData.units)
  protected showErrorMessage = signal(false)

  private switchControls(enable?: boolean, stack?: Array<string>): void {
    if (!stack) {
      stack = Object.keys(this.form.controls)
    }

    if (enable) {
      stack.forEach(controlName =>
        this.form.controls[controlName].enable()
      )
    } else {
      stack.forEach(controlName =>
        this.form.controls[controlName].disable()
      )
    }
  }

  constructor() { }

  ngOnInit(): void {
    this.settingsService.readSettings(
      (settingsData: SettingsListData) => {
        this.settings = settingsData

        if (!this.loadId()) {
          this.form.setValue({
            validityControl: 'done',
            fromDepartment: this.settings.currentDepartment.id,
            toDepartment: this.options.departments[0].id,
            service: this.options.services[0].id,
            packaging: this.options.packagings[0].id,
            length: '',
            width: '',
            height: '',
            weight: '',
            declaredCost: ''
          })
        }

        this.inputControlsData = this.inputControlsData.map(item => {
          item.placeHolder = UtilityService.parseStringWithParams(
            item.placeHolder,
            (params: Array<string>) => ({
              units: this.units[this.settings.unitsSystem.id][params[0]]
            })
          )
          return item
        })
      }
    )

    /**
     * At Create New Load page FormGroup is instantiated empty and have valid = true state.
     * As FormControls get added from child Item...Components FormGroup's state changes to valid = false.
     * This behavior affects submit button's disabled state, which is considered by Angular as an error.
     * validityControl does nothing except making FormGroup invalid initially.
     * */
    this.form = new UntypedFormGroup({
      validityControl: new UntypedFormControl('', Validators.required)
    })

    this.route.paramMap.subscribe(params => {
      this.loadId.set(params.get('loadId') || '')

      if (this.loadId()) {
        if (!this.form.controls['formed']) this.form.addControl('formed', new UntypedFormControl('', Validators.required))
        this.readLoad()
      }
    })
  }
  addFormControl(control: ItemFormControl) {
    this.form.addControl(control.name, control.instance)

    switch (control.name) {
      case 'fromDepartment':
      case 'toDepartment':
        this.addSelectToSync(control.instance)
        break;

      case 'status':
        this.addStatusHandler(control.instance)
        break;
    }
  }
  addSelectToSync(select: UntypedFormControl): void {
    let scope: EditLoadComponent = this
    let index: number = this.departmentsSync.push(select) - 1
    let otherSelect: UntypedFormControl | undefined

    select.valueChanges.subscribe({
      next(newValue: string) {
        if (!scope.loadId() || scope.form.controls['status']?.value === '1') {
          if (!otherSelect) {
            otherSelect = scope.departmentsSync.find((item, itemIndex) => item && itemIndex !== index)
          }
          if (newValue === scope.settings.currentDepartment.id) {
            if (otherSelect?.disabled) otherSelect.enable({ emitEvent: false })
          } else {
            otherSelect?.setValue(scope.settings.currentDepartment.id, { emitEvent: false })
            if (!otherSelect?.disabled) otherSelect?.disable({ emitEvent: false })
          }
        }
      }
    })
  }
  addStatusHandler(select: UntypedFormControl): void {
    let scope: EditLoadComponent = this
    let stack: Array<string>
    let stackId: string

    select.valueChanges.subscribe({
      next(newValue: string) {
        if (newValue === '0') {
          stack = Object.keys(scope.form.controls).filter(key => key !== 'status' && scope.form.controls[key].enabled)
          stackId = scope.loadId()
        }
        if (stack && stackId) {
          if (stackId === scope.loadId()) {
            scope.switchControls(newValue === '1', stack)
          } else {
            stack = []
            stackId = ''
          }
        }
      }
    })
  }
  onFormSubmit() {
    if (this.loadId()) {
      this.updateLoad()
    } else {
      this.createLoad()
    }
  }
  createLoad() {
    let raw: LoadsEntryData = this.form.getRawValue()

    this.loadsService.createLoad(
      (loadId: string) => this.router.navigate(['loads', loadId]),
      raw
    )
  }
  readLoad() {
    this.loadsService.readLoad(
      (loadData: LoadsEntryFullData) => {
        if (loadData) {
          this.form.setValue({
            validityControl: 'done',
            status: loadData.status.id,
            formed: loadData.formed,
            fromDepartment: loadData.fromDepartment.id,
            toDepartment: loadData.toDepartment.id,
            service: loadData.service.id,
            packaging: loadData.packaging.id,
            length: loadData.length,
            width: loadData.width,
            height: loadData.height,
            weight: loadData.weight,
            declaredCost: loadData.declaredCost
          })

          switch (loadData.status.id) {
            case '0':
              this.switchControls()
              break;

            case '1':
              this.switchControls(false, ['length', 'width', 'height', 'weight'])
              this.switchControls(true, ['status', 'service', 'packaging', 'declaredCost'])
              break;
          }
        } else {
          Object.keys(this.form.controls).forEach(controlName =>
            this.form.controls[controlName].reset({ value: '', disabled: true })
          )
          this.showErrorMessage.set(true)
        }
      },
      { id: this.loadId() }
    )
  }
  updateLoad() {
    let raw: LoadsEntryData = this.form.getRawValue()
    raw.id = this.loadId()

    this.loadsService.updateLoad(
      (loadId: string) => this.router.navigate(['loads', loadId]),
      raw
    )
  }

}
