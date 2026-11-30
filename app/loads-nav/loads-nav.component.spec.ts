import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, Router } from '@angular/router';
import { Subscription } from 'rxjs';

import { LoadsNavComponent } from './loads-nav.component';
import { SettingsService } from '@app/services/settings.service';
import { LoadsService } from '@app/services/loads.service';
import { UtilityService } from '@app/services/utility.service';

describe('LoadsNavComponent', () => {
  let component: LoadsNavComponent;
  let fixture: ComponentFixture<LoadsNavComponent>;
  let router: { navigate: ReturnType<typeof vi.fn> };
  let settingsData: { loadsNavButtons: boolean; loadsNavHotkeys: boolean };

  beforeEach(async () => {
    router = { navigate: vi.fn() };
    settingsData = { loadsNavButtons: true, loadsNavHotkeys: false };

    await TestBed.configureTestingModule({
      imports: [LoadsNavComponent],
      providers: [
        {
          provide: SettingsService,
          useValue: {
            readSettings: (callback: Function) => callback(settingsData)
          }
        },
        {
          provide: LoadsService,
          useValue: {
            getLoadsIds: (callback: Function) => callback(['load-1', 'load-2'])
          }
        },
        {
          provide: UtilityService,
          useValue: {
            subscribe: () => new Subscription()
          }
        },
        {
          provide: ActivatedRoute,
          useValue: {
            paramMap: {
              subscribe: (callback: Function) => {
                callback({ get: () => 'load-2' });
                return new Subscription();
              }
            }
          }
        },
        { provide: Router, useValue: router }
      ]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(LoadsNavComponent);
    fixture.componentRef.setInput('edit', true);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('tracks the current load and navigates between adjacent entries', () => {
    const instance: any = component;
    expect(instance.loadIndex()).toBe(1);
    expect(instance.loadsIds).toEqual(['load-1', 'load-2']);

    fixture.nativeElement.querySelector('button').click();
    expect(router.navigate).toHaveBeenCalledWith(['loads', 'load-1', 'edit']);

    router.navigate.mockClear();
    instance.loadIndex.set(0);
    fixture.detectChanges(false);
    fixture.nativeElement.querySelectorAll('button')[1].click();
    expect(router.navigate).toHaveBeenCalledWith(['loads', 'load-2', 'edit']);

    expect(component).toBeTruthy();
  });

  it('hides navigation controls when no load IDs are available', () => {
    settingsData = { loadsNavButtons: false, loadsNavHotkeys: false };
    const hiddenFixture = TestBed.createComponent(LoadsNavComponent);
    hiddenFixture.componentRef.setInput('edit', true);
    hiddenFixture.detectChanges();

    expect(hiddenFixture.nativeElement.querySelector('.page-controls')).toBeNull();
  });
});
