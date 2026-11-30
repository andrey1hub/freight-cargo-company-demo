import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ItemCheckboxComponent } from './item-checkbox.component';

describe('ItemCheckboxComponent', () => {
  let component: ItemCheckboxComponent;
  let fixture: ComponentFixture<ItemCheckboxComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ItemCheckboxComponent]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ItemCheckboxComponent);
    fixture.componentRef.setInput('data', {
      disabled: false,
      required: false,
      property: 'enabled',
      classes: '',
      label: 'Enabled',
      rowClasses: ''
    });
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
