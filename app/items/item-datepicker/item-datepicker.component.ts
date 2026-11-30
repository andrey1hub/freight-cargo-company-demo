import { Component, OnInit, ChangeDetectionStrategy, input, output } from '@angular/core';
import { ReactiveFormsModule, UntypedFormControl } from '@angular/forms';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { provideNativeDateAdapter } from '@angular/material/core';

import { FormItemDatepickerData } from '@app/models/form-item-datepicker-data.system';
import { ItemFormControl } from '@app/models/item-form-control.system';
import { DefaultValueComponent } from '@app/items/default-value/default-value.component';

@Component({
  imports: [
    ReactiveFormsModule,
    MatDatepickerModule,
    DefaultValueComponent
  ],
  providers: [provideNativeDateAdapter()],
  selector: 'app-item-datepicker',
  templateUrl: './item-datepicker.component.html',
  styleUrls: ['./item-datepicker.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager
})
export class ItemDatepickerComponent implements OnInit {
  public readonly data = input.required<FormItemDatepickerData>()

  public readonly controlOutputSignal = output<ItemFormControl>()

  protected controlStart!: UntypedFormControl
  protected controlEnd!: UntypedFormControl

  protected propertyStart!: string
  protected propertyEnd!: string

  constructor() { }

  ngOnInit(): void {
    let props: Array<string> = this.data().property.split(',')

    this.propertyStart = props[0]
    this.propertyEnd = props[1]

    this.controlStart = new UntypedFormControl(null)
    this.controlEnd = new UntypedFormControl(null)

    this.controlOutputSignal.emit({
      instance: this.controlStart,
      name: this.propertyStart
    })
    this.controlOutputSignal.emit({
      instance: this.controlEnd,
      name: this.propertyEnd
    })
  }

}
