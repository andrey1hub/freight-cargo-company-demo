import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ItemSelectComponent } from './item-select.component';

describe('ItemSelectComponent', () => {
  let component: ItemSelectComponent;
  let fixture: ComponentFixture<ItemSelectComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ItemSelectComponent]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ItemSelectComponent);
    fixture.componentRef.setInput('data', {
      disabled: false,
      required: false,
      property: 'department',
      classes: '',
      label: 'Department',
      clearable: false,
      rowClasses: '',
      labelClasses: '',
      inputClasses: '',
      stackId: 'department'
    });
    fixture.componentRef.setInput('stack', [{ id: 'dept', title: 'Department' }]);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
