import { Component, OnInit, ChangeDetectionStrategy, signal, inject } from '@angular/core';
import { Router, ActivatedRoute, RouterLink } from '@angular/router';
import { MatDialog } from '@angular/material/dialog';
import { CurrencyPipe, DatePipe } from '@angular/common';

import { LoadsService } from '@app/services/loads.service';
import { LoadsEntryFullData } from '@app/models/loads-entry-full-data.public';
import { appData } from '@app/data/app-data';
import { ConfirmDialogComponent } from '@app/mat/confirm-dialog/confirm-dialog.component';
import { SettingsService } from '@app/services/settings.service';
import { SettingsListData } from '@app/models/settings-list-data.public';
import { UnitsSystems } from '@app/models/units.system';
import { UtilityService } from '@app/services/utility.service';
import { LoadsNavComponent } from '@app/loads-nav/loads-nav.component';
import { TitlePipe } from '@app/pipes/title.pipe';

@Component({
  imports: [
    RouterLink,
    CurrencyPipe,
    DatePipe,
    LoadsNavComponent,
    TitlePipe
  ],
  selector: 'app-load',
  templateUrl: './load.component.html',
  styleUrls: ['./load.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager
})
export class LoadComponent implements OnInit {
  private router: Router = inject(Router)
  private route: ActivatedRoute = inject(ActivatedRoute)
  private settingsService: SettingsService = inject(SettingsService)
  private loadsService: LoadsService = inject(LoadsService)

  protected loadId = signal('')
  protected load = signal<LoadsEntryFullData | undefined>(undefined)
  protected readonly loadInStorageStatusId = '1'
  protected showLoad = signal(false)
  protected showErrorMessage = signal(false)
  protected readonly staticData = UtilityService.uniqueCopy(appData.load)
  protected readonly units: UnitsSystems = UtilityService.uniqueCopy(appData.units)
  protected settings!: SettingsListData

  constructor(public dialog: MatDialog) { }

  ngOnInit(): void {
    this.settingsService.readSettings(
      (settingsData: SettingsListData) => {
        this.settings = settingsData
      }
    )

    this.route.paramMap.subscribe(params => {
      this.loadId.set(params.get('loadId') || '')
      this.readLoad()
    })
  }
  readLoad() {
    this.loadsService.readLoad(
      (loadData: LoadsEntryFullData) => {
        if (loadData) {
          this.load.set(loadData)
          this.showLoad.set(true)
        } else {
          this.load.set(undefined)
          this.showErrorMessage.set(true)
        }
      },
      { id: this.loadId() }
    )
  }
  deleteLoad() {
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      width: '80%',
      data: {
        header: this.staticData.confirmHeader,
        text: this.staticData.confirmText,
        bttnCancel: this.staticData.confirmCancel,
        bttnOk: this.staticData.confirmDelete,
        handler: () => {
          this.loadsService.deleteLoad(
            (isDeleted: boolean) => {
              if (isDeleted) {
                dialogRef.close()
                this.router.navigate(['loads'])
              }
            },
            { id: this.loadId() }
          )
        }
      }
    })
  }

}
