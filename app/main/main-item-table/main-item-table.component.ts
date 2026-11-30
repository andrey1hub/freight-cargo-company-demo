import { Component, input, ChangeDetectionStrategy } from '@angular/core';

import { OptionsEntryData } from '@app/models/options-entry-data.public';
import { TitlePipe } from '@app/pipes/title.pipe';

@Component({
  imports: [
    TitlePipe
  ],
  selector: 'app-main-item-table',
  templateUrl: './main-item-table.component.html',
  styleUrls: ['./main-item-table.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager
})
export class MainItemTableComponent {
  public label = input<string>('')
  public values = input<{[key: string]: number}>({})
  public options = input<Array<OptionsEntryData>>([])
}
