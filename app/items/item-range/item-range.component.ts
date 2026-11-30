import { Component, OnInit, ChangeDetectionStrategy, input, output, signal } from '@angular/core';
import { NgStyle } from '@angular/common';
import { ReactiveFormsModule, UntypedFormControl } from '@angular/forms';

import { FormItemRangeData } from '@app/models/form-item-range-data.system';
import { ItemFormControl } from '@app/models/item-form-control.system';
import { DefaultValueComponent } from '@app/items/default-value/default-value.component';

@Component({
  imports: [
    NgStyle,
    ReactiveFormsModule,
    DefaultValueComponent
  ],
  selector: 'app-item-range',
  templateUrl: './item-range.component.html',
  styleUrls: ['./item-range.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager
})
export class ItemRangeComponent implements OnInit {
  public readonly data = input.required<FormItemRangeData>()

  public readonly controlOutputSignal = output<ItemFormControl>()

  protected control!: UntypedFormControl

  protected showRange = signal(false)
  protected value = signal<number | undefined>(undefined)

  constructor() { }

  ngOnInit(): void {
    this.value.set(this.data().min)

    this.control = new UntypedFormControl({
      value: this.value(),
      disabled: this.data().disabled
    })

    this.control.valueChanges.subscribe({
      next: (newValue: number) => {
        this.value.set(newValue)
      }
    })

    this.controlOutputSignal.emit({
      instance: this.control,
      name: this.data().property
    })
  }

  toggleRange(): void {
    this.showRange.set(!this.control.disabled && !this.showRange())
  }
  hideRange(): void {
    this.showRange.set(false)
  }

}
