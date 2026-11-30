import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';

import { LoadsListComponent } from './loads-list.component';
import { LoadService } from '@app/services/load.service';
import { SettingsService } from '@app/services/settings.service';

describe('LoadsListComponent', () => {
  let component: LoadsListComponent;
  let fixture: ComponentFixture<LoadsListComponent>;
  let loadService: {
    readLoadsList: ReturnType<typeof vi.fn>;
    getFilteredLoadsList: ReturnType<typeof vi.fn>;
  };

  const loadData = [
    {
      id: 'load-1',
      formed: '1720000000000',
      status: { id: '1' },
      fromDepartment: { id: 'd1', title: 'Department 1' },
      toDepartment: { id: 'd2', title: 'Department 2' },
      service: { id: 's1', title: 'Standard' },
      packaging: { id: 'p1', title: 'Box' }
    },
    {
      id: 'load-2',
      formed: '1720000001000',
      status: { id: '0' },
      fromDepartment: { id: 'd2', title: 'Department 2' },
      toDepartment: { id: 'd1', title: 'Department 1' },
      service: { id: 's2', title: 'Express' },
      packaging: { id: 'p2', title: 'Crate' }
    }
  ];

  beforeEach(async () => {
    loadService = {
      readLoadsList: vi.fn((handler: Function) => handler(loadData)),
      getFilteredLoadsList: vi.fn((handler: Function) => handler([loadData[0]]))
    };

    await TestBed.configureTestingModule({
      imports: [LoadsListComponent, RouterTestingModule],
      providers: [
        { provide: LoadService, useValue: loadService },
        { provide: SettingsService, useValue: { readSettings: () => {} } }
      ]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(LoadsListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('renders load rows and updates the list from filter results', () => {
    expect(loadService.readLoadsList).toHaveBeenCalled();
    expect(fixture.nativeElement.textContent).toContain('2');
    expect(fixture.nativeElement.textContent).toContain('load-1');
    expect(fixture.nativeElement.textContent).toContain('Express');
    expect(fixture.nativeElement.querySelector('.fw-light')).not.toBeNull();

    component.filterLoadsList({ id: 'load-1' } as any);
    expect(loadService.getFilteredLoadsList).toHaveBeenCalled();
    expect((component as any).loads()).toEqual([loadData[0]]);
  });
});
