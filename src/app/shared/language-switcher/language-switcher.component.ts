import { Component, Input, computed, inject } from '@angular/core';
import { AppLanguage, LanguageService } from '@app/core/services/language.service';

/**
 * Language toggle: one round icon for the language you can switch to ("ع" on an English page,
 * "EN" on an Arabic page; never a flag). The full language name is the tooltip and the accessible name.
 * In the signed-in layout use [reload]="true": AdminLTE / DataTables widgets are set up
 * once, so the page reloads in the new direction (plan 8.1). On the auth pages it switches live.
 * The markup is the same in both languages (only text and attributes change), so hydration is not affected.
 */
@Component({
  selector: 'app-language-switcher',
  standalone: true,
  template: `
    <button type="button" class="sb-lang-switch" [attr.lang]="target()" [title]="name()" [attr.aria-label]="name()"
      (click)="toggle()">{{ target() === 'ar' ? 'ع' : 'EN' }}</button>
  `,
})
export class LanguageSwitcherComponent {
  /** Reload the page after switching (signed-in layout). */
  @Input() reload = false;

  readonly language = inject(LanguageService);
  /** The language a click switches to. */
  readonly target = computed<AppLanguage>(() => (this.language.lang() === 'ar' ? 'en' : 'ar'));
  /** Its name, in its own language. */
  readonly name = computed(() => (this.target() === 'ar' ? 'العربية' : 'English'));
  private busy = false;

  async toggle(): Promise<void> {
    if (this.busy) {
      return;
    }
    this.busy = true;
    try {
      await this.language.setLanguage(this.target(), { reload: this.reload });
    } finally {
      this.busy = false;
    }
  }
}
