import { Component, input, ChangeDetectionStrategy } from '@angular/core';

import { MainItemTextData } from '@app/models/main-item-text-data.system';

@Component({
  selector: 'app-main-item',
  templateUrl: './main-item.component.html',
  styleUrls: ['./main-item.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager
})
export class MainItemComponent {
  public data = input<MainItemTextData>();
  public units = input<string>();
  public value = input<string>();
}
