import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { NgxSpinnerModule } from 'ngx-spinner';

import { LeaveRoutingModule } from './leave.routes';
import { LeaveTypeComponent } from './leave-type/leave-type.component';
import { LeavePolicyComponent } from './leave-policy/leave-policy.component';
import { LeaveApplicationComponent } from './leave-application/leave-application.component';
import { ConfirmDialogComponent } from '@app/shared/confirm-dialog/confirm-dialog.component';
import { SB_I18N, provideTranslocoScope } from '@app/core/i18n';

/**
 * Leave business module — mirrors CoreHRModule shape. Each component
 * hosts its own list + form via an internal viewMode flag.
 */
@NgModule({
  declarations: [
    LeaveTypeComponent,
    LeavePolicyComponent,
    LeaveApplicationComponent,
  ],
  imports: [
    CommonModule,
    LeaveRoutingModule,
    ReactiveFormsModule,
    FormsModule,
    NgxSpinnerModule,
    ConfirmDialogComponent,
    ...SB_I18N,
  ],
  providers: [provideTranslocoScope('leave')],
})
export class LeaveModule {}
