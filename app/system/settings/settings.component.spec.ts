import { ComponentFixture, TestBed } from '@angular/core/testing';
import { UntypedFormControl } from '@angular/forms';

import { SettingsComponent } from './settings.component';
import { SettingsService } from '@app/services/settings.service';

describe('SettingsComponent', () => {
  let component: SettingsComponent;
  let fixture: ComponentFixture<SettingsComponent>;
  let readSettings: ReturnType<typeof vi.fn>;
  let settingsService: {
    createSettings: ReturnType<typeof vi.fn>;
    updateSettings: ReturnType<typeof vi.fn>;
  };

  beforeEach(async () => {
    readSettings = vi.fn();
    settingsService = {
      createSettings: vi.fn(),
      updateSettings: vi.fn()
    };

    await TestBed.configureTestingModule({
      imports: [SettingsComponent],
      providers: [
        {
          provide: SettingsService,
          useValue: { readSettings, ...settingsService }
        }
      ]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(SettingsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  function addExpectedControls() {
    const form = (component as any).form;
    const names = [
      'currentDepartment', 'unitsSystem', 'showLoadsFilter',
      'keepFilterQuery', 'keepFilterHistory', 'loadsNavButtons',
      'loadsNavHotkeys'
    ];
    names.forEach(name => {
      if (!form.controls[name]) {
        component.addFormControl({ name, instance: new UntypedFormControl('') } as any);
      }
    });
  }

  it('creates first-run settings and locks setup selections when setup completes', () => {
    addExpectedControls();
    const initialData = {
      currentDepartment: { id: '1982543442' },
      unitsSystem: { id: 'cmkg' },
      showLoadsFilter: true,
      keepFilterQuery: false,
      keepFilterHistory: true,
      loadsNavButtons: true,
      loadsNavHotkeys: false,
      firstRunOfApp: [{ id: '', property: 'firstRunOfApp', modifier: 'text', stackId: '', value: 'yes' }]
    };
    (readSettings.mock.calls[0][0] as Function)(initialData);

    const response = { ...initialData, firstRunOfApp: undefined };
    settingsService.createSettings.mockImplementation((handler: Function) => handler(response));
    component.onFormSubmit();

    expect(settingsService.createSettings).toHaveBeenCalled();
    expect((component as any).showSuccessSetupMsg()).toBe(true);
    expect((component as any).settings().firstRunOfApp).toBeUndefined();
    expect((component as any).form.controls['currentDepartment'].disabled).toBe(true);
    expect((component as any).form.controls['unitsSystem'].disabled).toBe(true);
  });

  it('updates existing settings and reports a successful save', () => {
    addExpectedControls();
    const existing = {
      currentDepartment: { id: '1982543442' },
      unitsSystem: { id: 'cmkg' },
      showLoadsFilter: false,
      keepFilterQuery: true,
      keepFilterHistory: false,
      loadsNavButtons: false,
      loadsNavHotkeys: true
    };
    (readSettings.mock.calls[0][0] as Function)(existing);

    settingsService.updateSettings.mockImplementation((handler: Function) => handler(['setting-1']));
    component.onFormSubmit();

    expect(settingsService.updateSettings).toHaveBeenCalled();
    expect((component as any).showSuccessSavedMsg()).toBe(true);
    expect((component as any).showSuccessSetupMsg()).toBe(false);
  });
});
