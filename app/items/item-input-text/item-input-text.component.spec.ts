import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ItemInputTextComponent } from './item-input-text.component';

describe('ItemInputTextComponent', () => {
  let component: ItemInputTextComponent;
  let fixture: ComponentFixture<ItemInputTextComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ItemInputTextComponent]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ItemInputTextComponent);
    fixture.componentRef.setInput('data', {
      disabled: false,
      required: false,
      property: 'name',
      classes: '',
      label: 'Name',
      min: 0,
      isRow: true,
      rowClasses: '',
      labelClasses: '',
      inputClasses: '',
      validPattern: '',
      placeHolder: ''
    });
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
