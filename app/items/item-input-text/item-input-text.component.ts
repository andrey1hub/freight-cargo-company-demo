import { Component, OnInit, ChangeDetectionStrategy, input, output } from '@angular/core';
import { ReactiveFormsModule, UntypedFormControl, ValidatorFn, Validators } from '@angular/forms';

import { ItemFormControl } from '@app/models/item-form-control.system';
import { FormItemInputTextData } from '@app/models/form-item-input-text-data.system';
import { DefaultValueComponent } from '@app/items/default-value/default-value.component';

@Component({
  imports: [
    ReactiveFormsModule,
    DefaultValueComponent
  ],
  selector: 'app-item-input-text',
  templateUrl: './item-input-text.component.html',
  styleUrls: ['./item-input-text.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager
})
export class ItemInputTextComponent implements OnInit {
  public readonly data = input.required<FormItemInputTextData>()

  public readonly controlOutputSignal = output<ItemFormControl>()

  protected control!: UntypedFormControl

  constructor() { }

  ngOnInit(): void {
    let validators: Array<ValidatorFn> = []

    if (this.data().required) validators.push(Validators.required)
    if (this.data().min) validators.push(Validators.min(this.data().min))
    if (this.data().validPattern) validators.push(Validators.pattern(this.data().validPattern))

    if (this.data().disabled) {
      this.control = new UntypedFormControl({
        value: '',
        disabled: true
      })
    } else {
      this.control = new UntypedFormControl('', validators)
    }
    this.controlOutputSignal.emit({
      instance: this.control,
      name: this.data().property
    })
  }

}
