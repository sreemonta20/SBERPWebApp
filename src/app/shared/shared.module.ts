import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HeaderComponent } from './header/header.component';
import { NavbarComponent } from './navbar/navbar.component';
import { FooterComponent } from './footer/footer.component';
import { ControlSettingsComponent } from './control-settings/control-settings.component';
import { RouterModule } from '@angular/router';
import { SB_I18N } from '@app/core/i18n';
import { LanguageSwitcherComponent } from './language-switcher/language-switcher.component';



@NgModule({
  declarations: [
    HeaderComponent,
    NavbarComponent,
    FooterComponent,
    ControlSettingsComponent
  ],
  imports: [
    CommonModule,
    RouterModule,
    ...SB_I18N,
    LanguageSwitcherComponent
  ],
  exports: [
    HeaderComponent,
    NavbarComponent,
    FooterComponent,
    ControlSettingsComponent,
    LanguageSwitcherComponent
  ]
})
export class SharedModule { }