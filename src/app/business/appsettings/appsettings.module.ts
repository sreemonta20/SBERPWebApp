import { NgModule } from '@angular/core';
import { SB_I18N, provideTranslocoScope } from '@app/core/i18n';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms'; 

import { AppsettingsRoutingModule } from './appsettings.routes';
import { AppsettingsComponent } from './appsettings.component';


@NgModule({
  declarations: [
    AppsettingsComponent
  ],
  imports: [
    ...SB_I18N,
    CommonModule,
    AppsettingsRoutingModule,
    ReactiveFormsModule,
    FormsModule
  ],
  providers: [provideTranslocoScope('appsettings')],
})
export class AppsettingsModule { }
