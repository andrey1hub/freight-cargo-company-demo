import { Component, OnInit, ChangeDetectionStrategy, signal, inject } from '@angular/core';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';

import { LoadsService } from '@app/services/loads.service';
import { LoadsEntryFullData } from '@app/models/loads-entry-full-data.public';
import { FilterLoadsFullData } from '@app/models/filter-loads-full-data.public';
import { appData } from '@app/data/app-data';
import { LoadsFilterComponent } from './loads-filter/loads-filter.component';
import { TitlePipe } from '@app/pipes/title.pipe';
import { UtilityService } from '@app/services/utility.service';

@Component({
  imports: [
    DatePipe,
    RouterLink,
    LoadsFilterComponent,
    TitlePipe
  ],
  selector: 'app-loads-list',
  templateUrl: './loads-list.component.html',
  styleUrls: ['./loads-list.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager
})
export class LoadsListComponent implements OnInit {
  private loadsService: LoadsService = inject(LoadsService)
  protected loads = signal<Array<LoadsEntryFullData>>([])
  protected readonly loadInStorageStatusId = '1'
  protected readonly staticData = UtilityService.uniqueCopy(appData.loadsList)

  constructor() { }

  ngOnInit(): void {
    this.loadsService.readLoadsList((loadsData: Array<LoadsEntryFullData>) => { this.loads.set(loadsData) })
  }
  filterLoadsList(filterData: FilterLoadsFullData): void {
    this.loads.set(this.loadsService.getFilteredLoadsList(filterData))
  }

}
