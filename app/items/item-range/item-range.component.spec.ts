import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ItemRangeComponent } from './item-range.component';

describe('ItemRangeComponent', () => {
  let component: ItemRangeComponent;
  let fixture: ComponentFixture<ItemRangeComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ItemRangeComponent]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ItemRangeComponent);
    fixture.componentRef.setInput('data', {
      disabled: false,
      required: false,
      property: 'amount',
      classes: '',
      label: 'Amount',
      clearable: false,
      rowClasses: '',
      labelClasses: '',
      inputClasses: '',
      rangeClasses: '',
      min: 0,
      max: 100
    });
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('toggles and hides the range and reflects changed values', () => {
    const instance = component as any;
    component.toggleRange();
    expect(instance.showRange()).toBe(true);

    instance.control.setValue(42);
    expect(instance.value()).toBe(42);

    component.hideRange();
    expect(instance.showRange()).toBe(false);
    component.toggleRange();
    expect(fixture.nativeElement.querySelector('input[type="range"]')).not.toBeNull();
  });

  it('does not open a disabled range control', () => {
    fixture.destroy();
    fixture = TestBed.createComponent(ItemRangeComponent);
    fixture.componentRef.setInput('data', {
      disabled: true,
      required: false,
      property: 'amount',
      classes: '',
      label: 'Amount',
      clearable: false,
      rowClasses: '',
      labelClasses: '',
      inputClasses: '',
      rangeClasses: '',
      min: 5,
      max: 10
    });
    component = fixture.componentInstance;
    fixture.detectChanges();

    component.toggleRange();
    expect((component as any).showRange()).toBe(false);
    expect((component as any).value()).toBe(5);
  });
});
