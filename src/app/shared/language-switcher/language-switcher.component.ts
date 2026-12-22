import { Component, Input, inject } from '@angular/core';
import { TranslocoModule } from '@jsverse/transloco';
import { AppLanguage, LanguageService } from '@app/core/services/language.service';

/**
 * "English | العربية" switch. Each language name is written in its own language and script (never
 * a flag). In the signed-in layout use [reload]="true": AdminLTE / DataTables widgets are set up
 * once, so the page reloads in the new direction (plan 8.1). On the auth pages it switches live.
 * The markup is the same in both languages (only classes change), so hydration is not affected.
 */
@Component({
  selector: 'app-language-switcher',
  standalone: true,
  imports: [TranslocoModule],
  template: `
    <span class="sb-lang-switch" role="group" [attr.aria-label]="'language.label' | transloco">
      <i class="fas fa-globe mie-1" aria-hidden="true"></i>
      <a href="#" class="sb-lang-option" [class]="linkClass" lang="en" dir="ltr"
        [class.active]="language.lang() === 'en'" [attr.aria-current]="language.lang() === 'en' ? 'true' : null"
        (click)="choose('en', $event)">English</a>
      <span class="sb-lang-sep mx-1" aria-hidden="true">|</span>
      <a href="#" class="sb-lang-option" [class]="linkClass" lang="ar" dir="rtl"
        [class.active]="language.lang() === 'ar'" [attr.aria-current]="language.lang() === 'ar' ? 'true' : null"
        (click)="choose('ar', $event)">العربية</a>
    </span>
  `,
  styles: [
    `
      .sb-lang-switch { white-space: nowrap; }
      .mie-1 { margin-inline-end: 0.25rem; }
    `,
  ],
})
export class LanguageSwitcherComponent {
  /** Reload the page after switching (signed-in layout). */
  @Input() reload = false;
  /** Extra classes for the two links, e.g. 'text-white'. */
  @Input() linkClass = '';

  readonly language = inject(LanguageService);
  private busy = false;

  async choose(lang: AppLanguage, event: Event): Promise<void> {
    event.preventDefault();
    if (this.busy || lang === this.language.lang()) {
      return;
    }
    this.busy = true;
    try {
      await this.language.setLanguage(lang, { reload: this.reload });
    } finally {
      this.busy = false;
    }
  }
}
