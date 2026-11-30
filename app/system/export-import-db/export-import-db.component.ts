import { Component, OnInit, ChangeDetectionStrategy, signal, inject } from '@angular/core';
import { ReactiveFormsModule, UntypedFormControl, UntypedFormGroup, Validators } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';

import { appData } from '@app/data/app-data';
import { ConfirmDialogComponent } from '@app/mat/confirm-dialog/confirm-dialog.component';
import { CommandService } from '@app/services/command.service';
import { SettingsService } from '@app/services/settings.service';
import { LoadsService } from '@app/services/loads.service';
import { LoadsFilterService } from '@app/services/loads-filter.service';

@Component({
  imports: [
    ReactiveFormsModule
  ],
  selector: 'app-export-import-db',
  templateUrl: './export-import-db.component.html',
  styleUrls: ['./export-import-db.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager
})
export class ExportImportDbComponent implements OnInit {
  private commandService: CommandService = inject(CommandService)
  private settingsService: SettingsService = inject(SettingsService)
  private loadsService: LoadsService = inject(LoadsService)
  private loadsFilterService: LoadsFilterService = inject(LoadsFilterService)

  protected staticData = appData.systemDb
  protected exportFileName = signal('')
  protected importFileName = signal('')
  private importFile!: File | null
  protected dbRevision: string = ''

  protected showExportErrorMsg = signal(false)
  protected showImportErrorMsg = signal(false)
  protected showImportSuccessMsg = signal(false)

  protected formImport = new UntypedFormGroup({ file: new UntypedFormControl('', Validators.required) })

  constructor(public dialog: MatDialog) { }

  ngOnInit(): void {
    this.commandService.execCommand(
      (response: string) => {
        this.exportFileName.set(response)
        this.dbRevision = response.split('-')[3]
      },
      CommandService.DATA_TYPE_STRING,
      {
        command: CommandService.COMMAND_GENERATE,
        options: null
      }
    )

    this.formImport.valueChanges.subscribe({
      next: (newValue: { file: string }) => {
        this.importFile = newValue.file && (document.getElementById('import-file') as HTMLInputElement).files?.[0] || null
        this.importFileName.set(this.importFile && (this.importFile.name + ', ' + this.importFile.size + ' bytes') || '')
      }
    })
  }
  clearMessages(): void {
    this.showExportErrorMsg.set(false)
    this.showImportErrorMsg.set(false)
    this.showImportSuccessMsg.set(false)
  }
  /**
   * TODO: Disable export and reset of DB for first run of app
   */
  exportDb(): void {
    this.commandService.execCommand(
      (response: boolean | string) => {
        if (response) {
          let file = document.createElement('a')

          this.clearMessages()

          file.setAttribute('href', 'data:text/json;charset=utf-8,' + encodeURIComponent(response))
          file.setAttribute('download', this.exportFileName())
          file.style.display = 'none'
          document.body.appendChild(file)
          file.click()
          document.body.removeChild(file)
        } else {
          this.clearMessages()
          this.showExportErrorMsg.set(true)
        }
      },
      CommandService.DATA_TYPE_DB,
      {
        command: CommandService.COMMAND_DUMP,
        options: null
      }
    )
  }
  importDb(): void {
    this.importFile?.text().then((dump: string) => {
      this.commandService.execCommand(
        (response: boolean) => {
          this.clearMessages()
          if (response) {
            this.showImportSuccessMsg.set(true)
            this.formImport.setValue({ file: '' })
            this.settingsService.triggerUpdate()
          } else {
            this.showImportErrorMsg.set(true)
          }
        },
        CommandService.DATA_TYPE_DB,
        {
          command: CommandService.COMMAND_RESTORE,
          options: { dump }
        }
      )
    })
  }
  resetDb(): void {
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      width: '80%',
      data: {
        header: this.staticData.resetConfirmHeader,
        text: this.staticData.resetConfirmText,
        bttnCancel: this.staticData.resetConfirmCancel,
        bttnOk: this.staticData.resetConfirmOk,
        handler: () => {
          this.commandService.execCommand(
            (isReset: boolean) => {
              if (isReset) {
                dialogRef.close()
                this.loadsService.setStorageEmpty()
                this.loadsFilterService.setStorageEmpty()
                this.settingsService.clearSettings()
                this.settingsService.triggerUpdate()
              }
            },
            CommandService.DATA_TYPE_DB,
            {
              command: CommandService.COMMAND_RESET,
              options: null
            }
          )
        }
      }
    })
  }

}
