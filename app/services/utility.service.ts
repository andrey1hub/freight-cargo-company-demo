import { Service, inject } from '@angular/core';
import { DOCUMENT } from '@angular/common';
import { Subject, Subscription } from 'rxjs';

import { MenuItem } from '@app/models/menu-item.system';
import { MenuBundle } from '@app/models/menu-bundle.system';

@Service()
export class UtilityService {
  public static uniqueCopy(data: any): any {
    return data && JSON.parse(JSON.stringify(data))
  }
  public static buildMenu(data: Array<MenuItem>, initActive?: number): MenuBundle {
    let menuBundle: MenuBundle = {
      stack: data.map(item => ({
        id: item.link.split('/').join('_'),
        label: item.label,
        link: item.link
      })),
      linksStatus: {},
      setLinkActive: (id: string) => {
        Object.keys(menuBundle.linksStatus).forEach(key => {
          menuBundle.linksStatus[key] = false
        })

        menuBundle.linksStatus[id] = true
      }
    }

    menuBundle.stack.forEach((item: MenuItem, index: number) => {
      menuBundle.linksStatus[item.id] = typeof initActive === 'number' && initActive >= 0 ? index === initActive : false
    })

    return menuBundle
  }
  public static parseStringWithParams(string: string, handler: Function): string {
    let result: string
    let parsed: Array<string> = string.split(';;;')
    let values: any

    if (parsed?.length === 2 && handler && typeof handler === 'function') {
      result = parsed[0]
      values = handler(parsed[1].split(','))
      Object.keys(values).forEach(key => {
        result = result.split('%' + key + '%').join(values[key])
      })
    } else {
      result = string
    }
    return result
  }

  private provider = new Subject<KeyboardEvent>()

  constructor() {
    (inject(DOCUMENT) as Document || (window as Window).document).addEventListener('keyup', e => this.provider.next(e))
  }

  subscribe(keys: Array<string>, handler: Function): Subscription {
    return this.provider.subscribe({
      next: e => {
        if (keys.includes(e.code) && (e.target as HTMLElement).tagName !== 'INPUT') handler(e)
      }
    })
  }
}
