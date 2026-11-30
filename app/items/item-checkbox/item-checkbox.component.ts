import { Component, OnInit, ChangeDetectionStrategy, input, output } from '@angular/core';
import { ReactiveFormsModule, UntypedFormControl } from '@angular/forms';

import { FormItemCheckboxData } from '@app/models/form-item-checkbox-data.system';
import { ItemFormControl } from '@app/models/item-form-control.system';

@Component({
  imports: [
    ReactiveFormsModule
  ],
  selector: 'app-item-checkbox',
  templateUrl: './item-checkbox.component.html',
  styleUrls: ['./item-checkbox.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager
})
export class ItemCheckboxComponent implements OnInit {
  public readonly data = input.required<FormItemCheckboxData>()

  public readonly controlOutputSignal = output<ItemFormControl>()

  protected control!: UntypedFormControl

  constructor() { }

  ngOnInit(): void {
    if (this.data().disabled) {
      this.control = new UntypedFormControl({
        value: false,
        disabled: true
      })
    } else {
      this.control = new UntypedFormControl(false)
    }
    this.controlOutputSignal.emit({
      instance: this.control,
      name: this.data().property
    })
  }

}
