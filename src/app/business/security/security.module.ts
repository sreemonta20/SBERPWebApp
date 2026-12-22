import { NgModule } from '@angular/core';
import { SB_I18N, provideTranslocoScope } from '@app/core/i18n';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms'; 
import { NgxSpinnerModule } from 'ngx-spinner';
import { SecurityRoutingModule } from './security.routes';
import { AppUserRoleComponent } from './appuserrole/appuserrole.component';
import { AppUserProfileComponent } from './appuserprofile/appuserprofile.component';
import { AppUserMenuComponent } from './appusermenu/appusermenu.component';
import { RoleMenuComponent } from './role-menu/role-menu.component';
import { ConfirmDialogComponent } from "@app/shared/confirm-dialog/confirm-dialog.component";

@NgModule({
  declarations: [
    AppUserRoleComponent,
    AppUserProfileComponent,
    AppUserMenuComponent,
    RoleMenuComponent
  ],
  imports: [
    ...SB_I18N,
    CommonModule,
    SecurityRoutingModule,
    ReactiveFormsModule,
    FormsModule,
    NgxSpinnerModule,
    ConfirmDialogComponent
],
  providers: [provideTranslocoScope('security')],
})
export class SecurityModule { }
