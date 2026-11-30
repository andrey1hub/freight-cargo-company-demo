import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, Router } from '@angular/router';
import { BehaviorSubject } from 'rxjs';
import { UntypedFormControl } from '@angular/forms';

import { EditLoadComponent } from './edit-load.component';
import { SettingsService } from '@app/services/settings.service';
import { LoadService } from '@app/services/load.service';

describe('EditLoadComponent', () => {
  let component: EditLoadComponent;
  let fixture: ComponentFixture<EditLoadComponent>;
  let routeParams: BehaviorSubject<any>;
  let readSettings: ReturnType<typeof vi.fn>;
  let loadService: {
    readLoad: ReturnType<typeof vi.fn>;
    createLoad: ReturnType<typeof vi.fn>;
    updateLoad: ReturnType<typeof vi.fn>;
  };
  let router: { navigate: ReturnType<typeof vi.fn> };

  beforeEach(async () => {
    routeParams = new BehaviorSubject(convertToParamMap({}));
    readSettings = vi.fn();
    loadService = {
      readLoad: vi.fn(),
      createLoad: vi.fn(),
      updateLoad: vi.fn()
    };
    router = { navigate: vi.fn() };

    await TestBed.configureTestingModule({
      imports: [EditLoadComponent],
      providers: [
        { provide: SettingsService, useValue: { readSettings } },
        { provide: LoadService, useValue: loadService },
        { provide: Router, useValue: router },
        { provide: ActivatedRoute, useValue: { paramMap: routeParams } }
      ]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(EditLoadComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('initializes a new-load form and creates a load on submit', () => {
    const instance = component as any;
    const settings = {
      currentDepartment: { id: '1982543442' },
      unitsSystem: { id: 'cmkg' }
    };
    const callback = readSettings.mock.calls[0][0] as Function;
    callback(settings);

    expect(instance.form.controls['fromDepartment'].value).toBe('1982543442');

    component.onFormSubmit();
    const [handler, raw] = loadService.createLoad.mock.calls[0];
    expect(raw.fromDepartment).toBe('1982543442');
    handler('new-load');
    expect(router.navigate).toHaveBeenCalledWith(['loads', 'new-load']);
  });

  it('loads an existing record, applies status behavior, and updates it', () => {
    const instance = component as any;
    const callback = readSettings.mock.calls[0][0] as Function;
    callback({
      currentDepartment: { id: '1982543442' },
      unitsSystem: { id: 'cmkg' }
    });

    routeParams.next(convertToParamMap({ loadId: 'load-1' }));
    fixture.detectChanges();
    expect(loadService.readLoad).toHaveBeenCalled();

    const loadCallback = loadService.readLoad.mock.calls[0][0] as Function;
    loadCallback({
      id: 'load-1',
      status: { id: '1' },
      formed: '1000',
      fromDepartment: { id: '1982543442' },
      toDepartment: { id: '2341412442' },
      service: { id: 'srvc01' },
      packaging: { id: '0241241240' },
      length: '10',
      width: '20',
      height: '30',
      weight: '40',
      declaredCost: '50'
    });

    expect(instance.form.controls['length'].disabled).toBe(true);
    expect(instance.form.controls['status'].enabled).toBe(true);

    component.onFormSubmit();
    const [handler, raw] = loadService.updateLoad.mock.calls[0];
    expect(raw.id).toBe('load-1');
    handler('load-1');
    expect(router.navigate).toHaveBeenCalledWith(['loads', 'load-1']);
  });

  it('keeps synchronized departments and disables fields when status changes', () => {
    const instance = component as any;
    const callback = readSettings.mock.calls[0][0] as Function;
    callback({
      currentDepartment: { id: 'current' },
      unitsSystem: { id: 'cmkg' }
    });

    const first = new UntypedFormControl('current');
    const second = new UntypedFormControl('other');
    instance.departmentsSync = [];
    component.addSelectToSync(first);
    component.addSelectToSync(second);
    first.setValue('other');
    expect(second.value).toBe('current');
    expect(second.disabled).toBe(true);
    first.setValue('current');
    expect(second.enabled).toBe(true);

    instance.form.addControl('length', new UntypedFormControl('10'));
    instance.form.addControl('status', new UntypedFormControl('1'));
    const status = instance.form.controls['status'];
    component.addFormControl({ name: 'status', instance: status } as any);
    routeParams.next(convertToParamMap({ loadId: 'existing-load' }));
    status.setValue('0');
    expect(instance.form.controls['length'].disabled).toBe(true);
    status.setValue('1');
    expect(instance.form.controls['length'].enabled).toBe(true);
  });

  it('shows an error and disables fields when a record is missing', () => {
    const instance = component as any;
    const callback = readSettings.mock.calls[0][0] as Function;
    callback({
      currentDepartment: { id: '1982543442' },
      unitsSystem: { id: 'cmkg' }
    });

    routeParams.next(convertToParamMap({ loadId: 'missing-load' }));
    fixture.detectChanges();
    const loadCallback = loadService.readLoad.mock.calls[0][0] as Function;
    loadCallback(undefined);

    expect((component as any).showErrorMessage()).toBe(true);
    expect(instance.form.controls['formed'].disabled).toBe(true);
  });
});
