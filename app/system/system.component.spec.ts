import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';

import { SystemComponent } from './system.component';
import { SettingsService } from '@app/services/settings.service';

describe('SystemComponent', () => {
  let component: SystemComponent;
  let fixture: ComponentFixture<SystemComponent>;
  let router: Router;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SystemComponent, RouterTestingModule],
      providers: [
        {
          provide: SettingsService,
          useValue: {
            updateSignal: () => 0,
            readSettings: (handler: Function) => handler({
              firstRunOfApp: [{ property: 'firstRunOfApp' }]
            })
          }
        }
      ]
    }).compileComponents();
    router = TestBed.inject(Router);
    vi.spyOn(router, 'isActive').mockImplementation((url: any) => `${url}` === '/system/settings');
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(SystemComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('shows first-run information and toggles the selected menu item', () => {
    expect(fixture.nativeElement.textContent).toContain((component as any).appName);
    expect((component as any).settings().firstRunOfApp).toBeDefined();
    expect((component as any).menu.stack.length).toBeGreaterThan(0);

    component.menuShowToggle();
    expect((component as any).menuShow()).toBe(true);

    const activeItem = (component as any).menu.stack[0];
    component.menuShowToggle(activeItem.id);
    expect((component as any).menuShow()).toBe(false);
    expect((component as any).menu.linksStatus[activeItem.id]).toBe(true);
  });
});
