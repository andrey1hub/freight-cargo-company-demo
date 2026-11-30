import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';

import { MainItemTableComponent } from './main-item-table.component';

describe('MainItemTableComponent', () => {
  let fixture: ComponentFixture<MainItemTableComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MainItemTableComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(MainItemTableComponent);
    fixture.componentRef.setInput('label', 'Count by service');
    fixture.componentRef.setInput('options', [
      { id: 'usual', title: 'Usual' },
      { id: 'rapid', title: 'Rapid Delivery' },
    ]);
    fixture.componentRef.setInput('values', { usual: 12, rapid: 3 });
    fixture.detectChanges();
  });

  it('displays each option with its corresponding value in a row', () => {
    const rows = fixture.debugElement.queryAll(By.css('.row .row'));

    expect(rows.length).toBe(2);
    expect(rows[0].query(By.css('.col-10')).nativeElement.textContent.trim()).toBe('Usual');
    expect(rows[0].query(By.css('.col-2')).nativeElement.textContent.trim()).toBe('12');
    expect(rows[1].query(By.css('.col-10')).nativeElement.textContent.trim()).toBe('Rapid Delivery');
    expect(rows[1].query(By.css('.col-2')).nativeElement.textContent.trim()).toBe('3');
    expect(fixture.nativeElement.querySelector('select')).toBeNull();
  });
});
