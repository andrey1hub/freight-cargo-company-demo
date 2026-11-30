import { Component, input, OnDestroy, OnInit, ChangeDetectionStrategy, signal, inject } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Subscription } from 'rxjs';

import { SettingsService } from '@app/services/settings.service';
import { LoadsService } from '@app/services/loads.service';
import { UtilityService } from '@app/services/utility.service';
import { SettingsListData } from '@app/models/settings-list-data.public';
import { appData } from '@app/data/app-data';

@Component({
  selector: 'app-loads-nav',
  templateUrl: './loads-nav.component.html',
  styleUrls: ['./loads-nav.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager
})
export class LoadsNavComponent implements OnInit, OnDestroy {
  private route: ActivatedRoute = inject(ActivatedRoute)
  private router: Router = inject(Router)
  private settingsService: SettingsService = inject(SettingsService)
  private loadsService: LoadsService = inject(LoadsService)
  private utilityService: UtilityService = inject(UtilityService)

  public edit = input.required<boolean>()

  protected readonly staticData = UtilityService.uniqueCopy(appData.loadsNav)
  protected settings: SettingsListData | undefined
  private loadId: string = ''
  protected loadsIds: Array<string> = []
  protected loadIndex = signal(-1)

  private subs: Array<Subscription> = []

  private goTo(prev?: boolean): void {
    let route: Array<string> = ['loads']

    if (prev) {
      if (this.loadIndex() - 1 >= 0 && this.loadIndex() < this.loadsIds.length) {
        route.push(this.loadsIds[this.loadIndex() - 1])
      }
    } else {
      if (this.loadIndex() + 1 < this.loadsIds.length && this.loadIndex() >= 0) {
        route.push(this.loadsIds[this.loadIndex() + 1])
      }
    }

    if (this.edit()) route.push('edit')
    if (this.edit() && route.length === 3 || !this.edit() && route.length === 2) {
      this.router.navigate(route)
    }
  }

  constructor() { }

  ngOnInit(): void {
    this.settingsService.readSettings(
      (settingsData: SettingsListData) => {
        this.settings = settingsData

        if (this.settings.loadsNavButtons || this.settings.loadsNavHotkeys) {
          this.loadsIds = this.loadsService.getLoadsIds()
          this.getLoadIndex()

          this.subs[this.subs.length] = this.route.paramMap.subscribe(params => {
            this.loadId = params.get('loadId') || ''
            this.getLoadIndex()
          })
        }

        if (this.settings.loadsNavHotkeys) this.subs.push(
          this.utilityService.subscribe(['ArrowLeft', 'ArrowRight'], (e: KeyboardEvent) => {
            switch (e.code) {
              case 'ArrowLeft':
                this.goToPrevLoad()
                break;

              case 'ArrowRight':
                this.goToNextLoad()
                break;
            }
          })
        )
      }
    )
  }
  ngOnDestroy(): void {
    this.subs.forEach(sub => sub.unsubscribe())
  }

  getLoadIndex(): void {
    if (this.loadsIds.length && this.loadId) {
      this.loadIndex.set(this.loadsIds.findIndex(id => id === this.loadId))
    }
  }
  goToPrevLoad(): void {
    this.goTo(true)
  }
  goToNextLoad(): void {
    this.goTo()
  }

}
