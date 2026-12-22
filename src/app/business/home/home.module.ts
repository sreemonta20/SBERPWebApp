import { NgModule } from '@angular/core';
import { SB_I18N, provideTranslocoScope } from '@app/core/i18n';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms'; 

import { HomeRoutingModule } from './home.routes';
import { HomeComponent } from '../home/home.component';


@NgModule({
  declarations: [
    HomeComponent
  ],
  imports: [
    ...SB_I18N,
    CommonModule,
    HomeRoutingModule,
    ReactiveFormsModule,
    FormsModule
  ],
  providers: [provideTranslocoScope('home')],
})
export class HomeModule { }
