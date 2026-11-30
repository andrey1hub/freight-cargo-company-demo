import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, Router } from '@angular/router';
import { MatDialog } from '@angular/material/dialog';
import { Subscription } from 'rxjs';

import { LoadComponent } from './load.component';
import { SettingsService } from '@app/services/settings.service';
import { LoadService } from '@app/services/load.service';

describe('LoadComponent', () => {
  let component: LoadComponent;
  let fixture: ComponentFixture<LoadComponent>;
  let dialog: { open: ReturnType<typeof vi.fn> };
  let router: { navigate: ReturnType<typeof vi.fn> };
  let loadService: any;

  beforeEach(async () => {
    dialog = {
      open: vi.fn(() => ({
        close: vi.fn()
      }))
    };
    router = { navigate: vi.fn() };
    loadService = {
      readLoad: vi.fn((handler: Function) => handler({
        id: 'load-1',
        status: { id: '1', title: 'In storage' },
        fromDepartment: { id: 'dep-1', title: 'Department No. 1' },
        toDepartment: { id: 'dep-2', title: 'Department No. 2' },
        service: { id: 'srvc01', title: 'Usual' },
        packaging: { id: 'pkg-1', title: 'No packaging' },
        length: '10',
        width: '20',
        height: '30',
        weight: '40',
        declaredCost: '50',
        formed: '1000'
      })),
      deleteLoad: vi.fn((handler: Function) => handler(true))
    };

    await TestBed.configureTestingModule({
      imports: [LoadComponent],
      providers: [
        { provide: MatDialog, useValue: dialog },
        { provide: Router, useValue: router },
        {
          provide: ActivatedRoute,
          useValue: {
            paramMap: {
              subscribe: (callback: Function) => {
                callback({ get: () => 'load-1' });
                return new Subscription();
              }
            }
          }
        },
        {
          provide: SettingsService,
          useValue: { readSettings: (callback: Function) => callback({ unitsSystem: { id: 'cmkg' } }) }
        },
        { provide: LoadService, useValue: loadService }
      ]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(LoadComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('loads the selected element and deletes it through a confirmation dialog', () => {
    const instance: any = component;
    expect(instance.loadId()).toBe('load-1');
    expect(instance.load()?.id).toBe('load-1');
    expect(instance.showLoad()).toBe(true);

    component.deleteLoad();
    expect(dialog.open).toHaveBeenCalled();

    const config = dialog.open.mock.calls[0][1];
    config.data.handler();

    expect(loadService.deleteLoad).toHaveBeenCalled();
    expect(router.navigate).toHaveBeenCalledWith(['loads']);
  });
});
