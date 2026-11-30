import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';

import { ConfirmDialogComponent } from './confirm-dialog.component';

describe('ConfirmDialogComponent', () => {
  let component: ConfirmDialogComponent;
  let fixture: ComponentFixture<ConfirmDialogComponent>;
  let close: ReturnType<typeof vi.fn>;
  let handler: ReturnType<typeof vi.fn>;

  beforeEach(async () => {
    close = vi.fn();
    handler = vi.fn(() => true);
    await TestBed.configureTestingModule({
      imports: [ConfirmDialogComponent],
      providers: [
        { provide: MatDialogRef, useValue: { close } },
        { provide: MAT_DIALOG_DATA, useValue: { header: 'Confirm', text: ['Proceed?'], bttnCancel: 'Cancel', bttnOk: 'OK', handler } }
      ]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ConfirmDialogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('runs the confirmation handler and closes when cancelled or unhandled', () => {
    component.onOk();
    expect(handler).toHaveBeenCalledOnce();
    expect(close).not.toHaveBeenCalled();

    component.onCancel();
    expect(close).toHaveBeenCalledOnce();

    close.mockClear();
    (component.data as any).handler = undefined;
    component.onOk();
    expect(close).toHaveBeenCalledOnce();
  });
});
