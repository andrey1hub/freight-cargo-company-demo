import { Component, OnInit, ChangeDetectionStrategy, input, signal } from '@angular/core';
import { UntypedFormControl } from '@angular/forms';

@Component({
  selector: 'app-default-value',
  templateUrl: './default-value.component.html',
  styleUrls: ['./default-value.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager
})
export class DefaultValueComponent implements OnInit {
  public readonly controls = input.required<Array<UntypedFormControl>>()
  public readonly defaults = input.required<Array<string | null>>()

  protected isDefault = signal(false)

  constructor() { }

  ngOnInit(): void {
    this.controls().forEach(control => control.valueChanges.subscribe({ next: () => this.checkValue() }))
    this.checkValue()
  }

  checkValue(): void {
    this.isDefault.set(this.controls().every((control, index) => control.value === this.defaults()[index]))
  }
  defaultValue(): void {
    this.controls().forEach((control, index) => control.setValue(this.defaults()[index]))
  }

}
