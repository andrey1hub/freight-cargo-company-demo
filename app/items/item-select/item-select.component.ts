import { Component, input, OnInit, output, ChangeDetectionStrategy } from '@angular/core';
import { ReactiveFormsModule, UntypedFormControl, ValidatorFn, Validators } from '@angular/forms';

import { FormItemSelectData } from '@app/models/form-item-select-data.system';
import { ItemFormControl } from '@app/models/item-form-control.system';
import { OptionsEntryData } from '@app/models/options-entry-data.public';
import { DefaultValueComponent } from '@app/items/default-value/default-value.component';
import { TitlePipe } from '@app/pipes/title.pipe';

@Component({
    imports: [
        ReactiveFormsModule,
        DefaultValueComponent,
        TitlePipe
    ],
    selector: 'app-item-select',
    templateUrl: './item-select.component.html',
    styleUrls: ['./item-select.component.scss'],
    changeDetection: ChangeDetectionStrategy.Eager
})
export class ItemSelectComponent implements OnInit {
  public data = input.required<FormItemSelectData>()
  public stack = input<Array<OptionsEntryData>>()

  public controlOutputSignal = output<ItemFormControl>()

  protected control!: UntypedFormControl

  constructor() { }

  ngOnInit(): void {
    let validators: Array<ValidatorFn> = []

    if (this.data().required) validators.push(Validators.required)
    if (this.data().disabled) {
      this.control = new UntypedFormControl({
        value: '',
        disabled: true
      })
    } else {
      const stack = this.stack()
      this.control = new UntypedFormControl(stack?.length && stack[0].id || '', validators)
    }
    this.controlOutputSignal.emit({
      instance: this.control,
      name: this.data().property
    })
  }

}
