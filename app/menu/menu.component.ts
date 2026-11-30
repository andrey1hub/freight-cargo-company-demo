import { Component, ChangeDetectionStrategy } from '@angular/core';
import { RouterLink } from '@angular/router';

import { appMenu } from '@app/data/app-menu';
import { MenuBundle } from '@app/models/menu-bundle.system';
import { UtilityService } from '@app/services/utility.service';

@Component({
  imports: [RouterLink],
  selector: 'app-menu',
  templateUrl: './menu.component.html',
  styleUrls: ['./menu.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager
})
export class MenuComponent {
  protected readonly menu: MenuBundle = UtilityService.buildMenu(UtilityService.uniqueCopy(appMenu))

  constructor() { }

}
