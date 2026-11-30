import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';

import { MainComponent } from './main.component';
import { MainItemComponent } from './main-item/main-item.component';
import { LoadService } from '@app/services/load.service';
import { SettingsService } from '@app/services/settings.service';

describe('MainComponent', () => {
  let component: MainComponent;
  let fixture: ComponentFixture<MainComponent>;
  let settingsCallback: Function;
  let summaryCallback: Function;

  beforeEach(async () => {
    TestBed.configureTestingModule({
      imports: [ MainComponent ],
      providers: [
        {
          provide: LoadService,
          useValue: {
            readLoadsSummary: (handler: Function) => { summaryCallback = handler; }
          }
        },
        {
          provide: SettingsService,
          useValue: {
            readSettings: (handler: Function) => { settingsCallback = handler; }
          }
        }
      ]
    })
    await TestBed.compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(MainComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('updates main item inputs when main data changes', () => {
    const optionsData = (component as any).optionsData;
    (component as any).mainData.set({
      ...optionsData,
      currentDepartment: { id: 'dept', title: 'Department' },
      unitsSystem: { id: 'cmkg', title: 'Meter, Kilogram' },
      loadsNavHotkeys: false,
      keepFilterQuery: false,
      keepFilterHistory: false,
      loadsNavButtons: false,
      showLoadsFilter: false,
      totalRecords: 1,
      totalInStorage: 1,
      totalWeight: 12,
      totalVolume: 2,
      totalByDepartment: {},
      totalByService: {},
      totalByPackaging: {}
    });
    fixture.detectChanges();

    const items = fixture.debugElement.queryAll(By.directive(MainItemComponent));
    const departmentItem = items[0].componentInstance as MainItemComponent;
    const weightItem = items[2].componentInstance as MainItemComponent;

    expect(departmentItem.data()?.label).toBe('Department');
    expect(departmentItem.value()).toBe('Department');
    expect(weightItem.value()).toBe(12);
    expect(weightItem.units()).toBe('kg');

    (component as any).mainData.update((data: any) => ({
      ...data,
      unitsSystem: { id: 'inlb', title: 'Inch, Pound' },
      totalWeight: 24
    }));
    fixture.detectChanges();

    expect(weightItem.value()).toBe(24);
    expect(weightItem.units()).toBe('lb');
  });

  it('merges settings and converts volume for metric units', () => {
    settingsCallback({
      unitsSystem: { id: 'cmkg', title: 'Meter, Kilogram' },
      currentDepartment: { id: 'dept-1', title: 'Department 1' }
    } as any);
    summaryCallback({
      totalRecords: 3,
      totalInStorage: 2,
      totalWeight: 10,
      totalVolume: 2500000,
      totalByDepartment: {},
      totalByService: {},
      totalByPackaging: {}
    });

    expect((component as any).mainData().currentDepartment.id).toBe('dept-1');
    expect((component as any).mainData().totalVolume).toBe(2.5);

    settingsCallback({
      unitsSystem: { id: 'inlb', title: 'Inch, Pound' },
      currentDepartment: { id: 'dept-2', title: 'Department 2' }
    } as any);
    summaryCallback({
      totalRecords: 4,
      totalInStorage: 1,
      totalWeight: 20,
      totalVolume: 12,
      totalByDepartment: {},
      totalByService: {},
      totalByPackaging: {}
    });
    expect((component as any).mainData().totalVolume).toBe(12);
  });
});
