import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ItemDatepickerComponent } from './item-datepicker.component';

describe('ItemDatepickerComponent', () => {
  let component: ItemDatepickerComponent;
  let fixture: ComponentFixture<ItemDatepickerComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ItemDatepickerComponent]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ItemDatepickerComponent);
    fixture.componentRef.setInput('data', {
      disabled: false,
      required: false,
      property: 'start,end',
      classes: '',
      label: 'Dates',
      clearable: false,
      foldable: false,
      labelClasses: '',
      inputClasses: '',
      inputStartClasses: '',
      inputEndClasses: '',
      placeHolderStart: '',
      placeHolderEnd: ''
    });
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
