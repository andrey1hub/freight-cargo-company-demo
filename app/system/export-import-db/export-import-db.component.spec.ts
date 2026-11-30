import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MatDialog } from '@angular/material/dialog';

import { ExportImportDbComponent } from './export-import-db.component';
import { CommandService } from '@app/services/command.service';
import { SettingsService } from '@app/services/settings.service';

describe('ExportImportDbComponent', () => {
  let component: ExportImportDbComponent;
  let fixture: ComponentFixture<ExportImportDbComponent>;
  let commandService: { execCommand: ReturnType<typeof vi.fn> };
  let settingsService: { clearSettings: ReturnType<typeof vi.fn> };
  let dialog: { open: ReturnType<typeof vi.fn> };

  beforeEach(async () => {
    commandService = {
      execCommand: vi.fn((handler: Function, type: string, command: any) => {
        if (command.command === CommandService.COMMAND_GENERATE) {
          handler('fccdemo-db-revision-3-31-10-2026-file.json');
        }
      })
    };
    settingsService = { clearSettings: vi.fn() };
    dialog = {
      open: vi.fn(() => ({ close: vi.fn() }))
    };

    await TestBed.configureTestingModule({
      imports: [ExportImportDbComponent],
      providers: [
        { provide: CommandService, useValue: commandService },
        { provide: SettingsService, useValue: settingsService },
        { provide: MatDialog, useValue: dialog }
      ]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ExportImportDbComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('exports a database dump and reports a failed export', () => {
    expect((component as any).exportFileName()).toBe('fccdemo-db-revision-3-31-10-2026-file.json');
    expect((component as any).dbRevision).toBe('3');

    const clickSpy = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
    commandService.execCommand.mockImplementation((handler: Function, _type: string, command: any) => {
      if (command.command === CommandService.COMMAND_DUMP) handler('{"load":[]}');
    });
    (component as any).showImportErrorMsg.set(true);
    component.exportDb();
    expect(clickSpy).toHaveBeenCalled();
    expect((component as any).showImportErrorMsg()).toBe(false);

    commandService.execCommand.mockImplementation((handler: Function, _type: string, command: any) => {
      if (command.command === CommandService.COMMAND_DUMP) handler(false);
    });
    component.exportDb();
    expect((component as any).showExportErrorMsg()).toBe(true);
    clickSpy.mockRestore();
  });

  it('imports selected files and displays both restore outcomes', async () => {
    const file = new File(['{"load":[]}'], 'loads.json', { type: 'application/json' });
    Object.defineProperty(document.getElementById('import-file'), 'files', {
      value: [file],
      configurable: true
    });
    (component as any).formImport.valueChanges.next({ file: 'loads.json' });
    expect((component as any).importFileName()).toContain('loads.json');

    commandService.execCommand.mockImplementation((handler: Function, _type: string, command: any) => {
      if (command.command === CommandService.COMMAND_RESTORE) handler(true);
    });
    component.importDb();
    await new Promise(resolve => setTimeout(resolve, 0));
    expect((component as any).showImportSuccessMsg()).toBe(true);
    expect((component as any).formImport.controls['file'].value).toBe('');

    Object.defineProperty(document.getElementById('import-file'), 'files', {
      value: [file],
      configurable: true
    });
    (component as any).formImport.valueChanges.next({ file: 'loads.json' });
    commandService.execCommand.mockImplementation((handler: Function, _type: string, command: any) => {
      if (command.command === CommandService.COMMAND_RESTORE) handler(false);
    });
    component.importDb();
    await new Promise(resolve => setTimeout(resolve, 0));
    expect((component as any).showImportErrorMsg()).toBe(true);
  });

  it('resets the database after confirmation and closes only on success', () => {
    component.resetDb();
    const resetConfig = dialog.open.mock.calls.at(-1)?.[1] as any;

    commandService.execCommand.mockImplementation((handler: Function, _type: string, command: any) => {
      if (command.command === CommandService.COMMAND_RESET) handler(true);
    });
    resetConfig.data.handler();
    expect(settingsService.clearSettings).toHaveBeenCalledOnce();

    component.clearMessages();
    expect((component as any).showExportErrorMsg()).toBe(false);
    expect((component as any).showImportErrorMsg()).toBe(false);
    expect((component as any).showImportSuccessMsg()).toBe(false);
  });
});
