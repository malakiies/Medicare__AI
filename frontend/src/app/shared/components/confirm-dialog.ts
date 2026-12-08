import { Component, inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';

export interface ConfirmData { title: string; message: string; confirmLabel?: string; danger?: boolean; }

@Component({
  selector: 'app-confirm-dialog',
  imports: [MatDialogModule],
  template: `
    <h2 mat-dialog-title>{{ data.title }}</h2>
    <mat-dialog-content>{{ data.message }}</mat-dialog-content>
    <mat-dialog-actions align="end">
      <button class="btn btn-ghost" type="button" mat-dialog-close>Annuler</button>
      <button class="btn" [class.btn-danger]="data.danger" [class.btn-primary]="!data.danger" type="button" [mat-dialog-close]="true">{{ data.confirmLabel ?? 'Confirmer' }}</button>
    </mat-dialog-actions>
  `
})
export class ConfirmDialog {
  data = inject<ConfirmData>(MAT_DIALOG_DATA);
}
