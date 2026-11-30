import { TestBed } from '@angular/core/testing';

import { UtilityService } from './utility.service';

describe('UtilityService', () => {
  let service: UtilityService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(UtilityService);
  });

  it('builds menu state and expands string templates', () => {
    const menu = UtilityService.buildMenu([
      { id: 'home', label: 'Home', link: '/home' },
      { id: 'settings', label: 'Settings', link: '/settings' }
    ], 1);

    expect(menu.stack[0].id).toBe('_home');
    expect(menu.linksStatus._home).toBe(false);
    menu.setLinkActive('_home');
    expect(menu.linksStatus._home).toBe(true);

    const text = UtilityService.parseStringWithParams('Distance: %value% km;;;value', () => ({ value: '12' }));
    expect(text).toBe('Distance: 12 km');

    const copy = UtilityService.uniqueCopy({ nested: { value: 1 } });
    copy.nested.value = 2;
    expect(UtilityService.uniqueCopy({ nested: { value: 1 } }).nested.value).toBe(1);
  });
});
