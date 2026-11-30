import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormControl } from '@angular/forms';

import { DefaultValueComponent } from './default-value.component';

describe('DefaultValueComponent', () => {
  let component: DefaultValueComponent;
  let fixture: ComponentFixture<DefaultValueComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DefaultValueComponent]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(DefaultValueComponent);
    fixture.componentRef.setInput('controls', [new FormControl('alpha'), new FormControl('beta')]);
    fixture.componentRef.setInput('defaults', ['alpha', 'beta']);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
