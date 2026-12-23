import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Injectable, PLATFORM_ID, REQUEST, computed, inject, signal } from '@angular/core';
import { TranslocoService } from '@jsverse/transloco';
import { firstValueFrom } from 'rxjs';
import { APIConstants } from '@app/core/constants';
import { gatewayUrl } from '@environments/environment';
import { CommonService } from './common.service';

export type AppLanguage = 'en' | 'ar';
export type TextDirection = 'ltr' | 'rtl';

export const SUPPORTED_LANGUAGES: readonly AppLanguage[] = ['en', 'ar'];
export const DEFAULT_LANGUAGE: AppLanguage = 'en';
/** Same cookie name as the backend (SBERP.Shared.Localization) and index.html. */
export const LANGUAGE_COOKIE = 'sberp_lang';
const COOKIE_MAX_AGE_SECONDS = 365 * 24 * 60 * 60;
/** <link id> of the theme stylesheet written by index.html (dist/sberp-ltr.css or sberp-rtl.css). */
const THEME_LINK_ID = 'sberp-theme';
const THEME_FILES: Record<TextDirection, string> = { ltr: 'sberp-ltr.css', rtl: 'sberp-rtl.css' };
/** Class set by index.html while an Arabic page waits for its texts (hides the English placeholder). */
const PENDING_CLASS = 'sberp-i18n-pending';

/** 'ar' / 'ar-AE' / 'AR' -> 'ar'; anything else that is not supported -> null. */
export function normalizeLanguage(value: string | null | undefined): AppLanguage | null {
  const lang = (value ?? '').trim().toLowerCase().slice(0, 2);
  return (SUPPORTED_LANGUAGES as readonly string[]).includes(lang) ? (lang as AppLanguage) : null;
}

export interface SetLanguageOptions {
  /** Save to the signed-in user's profile (PUT /gateway/user/updatePreferredLanguage). Default true. */
  persist?: boolean;
  /**
   * Reload the page after switching. The signed-in layout uses AdminLTE / DataTables jQuery widgets
   * that are set up once, so the header switcher reloads (plan 8.1). Default false.
   */
  reload?: boolean;
}

/**
 * Single owner of the UI language (English / Arabic) and direction.
 * - Start-up: sberp_lang cookie -> browser language -> English (server: cookie of the request).
 * - Applies <html lang dir>, the LTR / RTL theme stylesheet and the Transloco active language.
 * - Remembers the choice in the sberp_lang cookie (1 year) and, when signed in, in the user profile.
 * - After login the profile's PreferredLanguage wins (applyPreferredLanguage).
 */
@Injectable({
  providedIn: 'root',
})
export class LanguageService {
  private readonly document = inject(DOCUMENT);
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  private readonly request = inject(REQUEST, { optional: true });
  private readonly transloco = inject(TranslocoService);
  private readonly http = inject(HttpClient);
  private readonly commonService = inject(CommonService);

  private readonly current = signal<AppLanguage>(DEFAULT_LANGUAGE);
  /** Active language: 'en' | 'ar'. */
  readonly lang = this.current.asReadonly();
  /** Text direction of the active language. */
  readonly dir = computed<TextDirection>(() => (this.current() === 'ar' ? 'rtl' : 'ltr'));
  readonly isRtl = computed(() => this.current() === 'ar');

  /**
   * App initializer: picks the start-up language, applies it and loads its texts (and the English
   * fallback) before the first render, so prerendered pages hydrate with the right text.
   */
  async init(): Promise<void> {
    const lang = this.detectInitialLanguage();
    this.applyDocument(lang);
    try {
      await firstValueFrom(this.transloco.load(lang));
    } catch {
      console.error(`Loading the "${lang}" texts failed; English is used.`);
    }
    this.transloco.setActiveLang(lang);
    this.current.set(lang);
    this.document.documentElement.classList.remove(PENDING_CLASS);
  }

  /** Switches the UI language. See SetLanguageOptions for persist / reload. */
  async setLanguage(value: AppLanguage | string, options: SetLanguageOptions = {}): Promise<void> {
    const lang = normalizeLanguage(value);
    if (!lang) {
      return;
    }
    const { persist = true, reload = false } = options;
    const changed = lang !== this.current();

    this.writeCookie(lang);
    if (persist && changed) {
      await this.savePreferredLanguage(lang);
    }
    if (!changed) {
      return;
    }
    if (reload && this.isBrowser) {
      this.document.defaultView?.location.reload();
      return;
    }
    await this.apply(lang);
  }

  /**
   * After login: the profile's PreferredLanguage (login response / profile) wins over the cookie and
   * is copied to it. Nothing is sent back to the server.
   */
  async applyPreferredLanguage(preferred: string | null | undefined): Promise<void> {
    const lang = normalizeLanguage(preferred);
    if (lang) {
      await this.setLanguage(lang, { persist: false });
    }
  }

  /** Language and direction of the active language, for jQuery plugins and charts. */
  snapshot(): { lang: AppLanguage; dir: TextDirection } {
    return { lang: this.current(), dir: this.dir() };
  }

  /**
   * DataTables "language" option in the active language (texts in common.dataTables of the root
   * translation files). Usage: $(table).DataTable({ ..., language: this.languageService.dataTablesLanguage() }).
   */
  dataTablesLanguage(): Record<string, unknown> {
    return this.transloco.translateObject('common.dataTables') ?? {};
  }

  private async apply(lang: AppLanguage): Promise<void> {
    try {
      await firstValueFrom(this.transloco.load(lang));
    } catch {
      console.error(`Loading the "${lang}" texts failed.`);
    }
    this.applyDocument(lang);
    this.transloco.setActiveLang(lang);
    this.current.set(lang);
  }

  /** <html lang dir> (server and browser) and, in the browser, the theme stylesheet. */
  private applyDocument(lang: AppLanguage): void {
    const dir: TextDirection = lang === 'ar' ? 'rtl' : 'ltr';
    const html = this.document.documentElement;
    html.setAttribute('lang', lang);
    html.setAttribute('dir', dir);
    if (this.isBrowser) {
      this.swapThemeStylesheet(dir);
    }
  }

  /**
   * Exactly one theme stylesheet is loaded. The new one is added first and the old one removed when
   * it has loaded, so the page is never unstyled while switching.
   */
  private swapThemeStylesheet(dir: TextDirection): void {
    const href = THEME_FILES[dir];
    const head = this.document.head;
    const current = this.document.getElementById(THEME_LINK_ID) as HTMLLinkElement | null;
    if (current?.getAttribute('href') === href) {
      return;
    }
    const link = this.document.createElement('link');
    link.rel = 'stylesheet';
    link.href = href;
    if (!current) {
      link.id = THEME_LINK_ID;
      head.appendChild(link);
      return;
    }
    link.onload = link.onerror = () => {
      current.remove();
      link.id = THEME_LINK_ID;
    };
    current.after(link);
  }

  private detectInitialLanguage(): AppLanguage {
    const fromCookie = normalizeLanguage(this.readCookie());
    if (fromCookie) {
      return fromCookie;
    }
    if (this.isBrowser) {
      // same rule as the inline script in index.html
      const browserLang = this.document.defaultView?.navigator?.language;
      return normalizeLanguage(browserLang) === 'ar' ? 'ar' : DEFAULT_LANGUAGE;
    }
    return DEFAULT_LANGUAGE;
  }

  private readCookie(): string | null {
    const cookies = this.isBrowser ? this.document.cookie : this.request?.headers.get('cookie') ?? '';
    const match = (cookies || '').match(new RegExp(`(?:^|;\\s*)${LANGUAGE_COOKIE}=([^;]*)`));
    if (!match) {
      return null;
    }
    try {
      return decodeURIComponent(match[1]);
    } catch {
      // a malformed value (e.g. "%E0%A4%A") must not stop the app initializer (blank page)
      return null;
    }
  }

  private writeCookie(lang: AppLanguage): void {
    if (!this.isBrowser) {
      return;
    }
    const secure = this.document.location?.protocol === 'https:' ? '; Secure' : '';
    this.document.cookie = `${LANGUAGE_COOKIE}=${lang}; path=/; max-age=${COOKIE_MAX_AGE_SECONDS}; SameSite=Lax${secure}`;
  }

  /** Best effort: a failure keeps the language for this browser (cookie) and logs a warning. */
  private async savePreferredLanguage(lang: AppLanguage): Promise<void> {
    if (!this.isBrowser || !this.commonService.sessionSnapshot().isLoggedIn) {
      return;
    }
    try {
      await firstValueFrom(
        this.http.put(`${gatewayUrl}${APIConstants.API_UPDATE_PREFERRED_LANGUAGE_URL}`, { Language: lang }),
      );
    } catch {
      console.warn('Saving the preferred language to the profile failed; it is kept in this browser only.');
    }
  }
}
