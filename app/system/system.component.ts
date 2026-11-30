import { Component, OnInit, ChangeDetectionStrategy, signal, inject, effect } from '@angular/core';
import { Router, RouterLink, RouterOutlet } from '@angular/router';
import { NgStyle } from '@angular/common';

import { UtilityService } from '@app/services/utility.service';
import { systemMenu } from '@app/data/system-menu';
import { MenuBundle } from '@app/models/menu-bundle.system';
import { appData } from '@app/data/app-data';
import { MenuItem } from '@app/models/menu-item.system';
import { SettingsListData } from '@app/models/settings-list-data.public';
import { SettingsService } from '@app/services/settings.service';

@Component({
  imports: [
    RouterLink,
    RouterOutlet,
    NgStyle
  ],
  selector: 'app-system',
  templateUrl: './system.component.html',
  styleUrls: ['./system.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager
})
export class SystemComponent implements OnInit {
  private settingsService: SettingsService = inject(SettingsService)
  private router: Router = inject(Router)

  protected menu!: MenuBundle
  protected menuShow = signal(false)
  protected appName = appData.appName
  protected appVersion = appData.appVersion
  protected staticData = UtilityService.uniqueCopy(appData.system)
  protected settings = signal<SettingsListData | undefined>(undefined)
  private systemMenuData: Array<MenuItem> = UtilityService.uniqueCopy(systemMenu)

  constructor() {
    effect(() => {
      if (this.settingsService.updateSignal() > 0) {
        this.getSettingsData()
      }
    })
  }

  ngOnInit(): void {
    this.getSettingsData()

    /**
     * TODO: Replace deprecated isActive method
     */
    this.menu = UtilityService.buildMenu(this.systemMenuData, this.systemMenuData.findIndex(item => this.router.isActive(item.link, true)))
  }
  menuShowToggle(activeLinkId?: string): void {
    if (activeLinkId) this.menu.setLinkActive(activeLinkId)
    this.menuShow.update(show => !show)
  }

  getSettingsData(): void {
    this.settingsService.readSettings(
      (settingsData: SettingsListData) => {
        this.settings.set(settingsData)
      }
    )
  }

}
