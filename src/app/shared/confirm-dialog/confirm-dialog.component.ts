import { CommonModule } from '@angular/common';
import { TranslocoModule } from '@jsverse/transloco';
import {
  Component,
  EventEmitter,
  Input,
  Output,
  ViewChild,
  ElementRef,
} from '@angular/core';
declare var $: any;

@Component({
  selector: 'app-confirm-dialog',
  standalone: true,
  imports: [CommonModule, TranslocoModule],
  templateUrl: './confirm-dialog.component.html',
  styleUrl: './confirm-dialog.component.css',
})
export class ConfirmDialogComponent {
  // Empty = the translated default (common.confirmDialog.*). Pass already translated texts, e.g.
  // [title]="'common.confirmDialog.deleteTitle' | transloco".
  @Input() title: string = '';
  @Input() message: string = '';
  @Input() confirmButtonText: string = '';
  @Input() confirmButtonClass: string = 'btn-danger'; // danger, primary, success, warning...
  @Input() cancelButtonText: string = '';

  @Output() confirmed = new EventEmitter<void>();
  @Output() cancelled = new EventEmitter<void>();

  private modalElement: any; // jQuery reference

  constructor() {}

  ngAfterViewInit() {
    this.modalElement = $('#confirmModal');
  }

  open(): void {
    this.modalElement.modal('show');
  }

  close(): void {
    this.modalElement.modal('hide');
  }

  onConfirm(): void {
    this.confirmed.emit();
    this.close();
  }

  onCancel(): void {
    this.cancelled.emit();
    this.close();
  }
}
