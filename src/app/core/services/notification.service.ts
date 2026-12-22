import { HttpErrorResponse } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { TranslocoService } from '@jsverse/transloco';
import { ToastrService } from 'ngx-toastr';

/**
 * English toast titles used across the screens (MessageConstants.*_TITLE) -> translation keys, so
 * existing calls such as showError(msg, MessageConstants.GENERAL_ERROR_TITLE) show Arabic titles.
 */
const KNOWN_TITLES: Record<string, string> = {
  success: 'common.toast.successTitle',
  error: 'common.toast.errorTitle',
  warning: 'common.toast.warningTitle',
  info: 'common.toast.infoTitle',
  information: 'common.toast.infoTitle',
  'permission denied': 'common.toast.permissionDeniedTitle',
};

/** API answer shapes: Security { Message, MessageCode }, HR { message, messageCode }. */
interface ApiMessage {
  Message?: string;
  message?: string;
  MessageCode?: string;
  messageCode?: string;
}

@Injectable({
  providedIn: 'root'
})
export class NotificationService {

  constructor(
    private toastr: ToastrService,
    private transloco: TranslocoService,
  ) { }

  // Toast position: always toast-top-right. In Arabic the RTL theme (rtlcss) places that class on
  // the top-LEFT edge, so no position override is needed here.

  /** message: a text, a translation key ('common.toast.saved') or an API response / error body. */
  showSuccess(message: any, title?: any){
      this.toastr.success(this.messageText(message), this.titleText(title, 'common.toast.successTitle'))
  }

  showError(message: any, title?: any){
      this.toastr.error(this.messageText(message), this.titleText(title, 'common.toast.errorTitle'))
  }

  showInfo(message: any, title?: any){
      this.toastr.info(this.messageText(message), this.titleText(title, 'common.toast.infoTitle'))
  }

  showWarning(message: any, title?: any){
      this.toastr.warning(this.messageText(message), this.titleText(title, 'common.toast.warningTitle'))
  }

  /**
   * Text to show for an API answer: the translation of api.<MessageCode> when that key exists
   * (src/assets/i18n), otherwise the server's Message (already in the request's language),
   * otherwise the fallback key / text.
   */
  apiMessage(response: unknown, fallback = 'common.toast.unexpected'): string {
    const body = this.unwrap(response);
    const code = body?.MessageCode ?? body?.messageCode;
    if (code) {
      const key = `api.${code}`;
      if (this.hasKey(key)) {
        return this.transloco.translate(key);
      }
    }
    const serverText = body?.Message ?? body?.message;
    if (typeof serverText === 'string' && serverText.trim()) {
      return serverText;
    }
    return this.translateIfKey(fallback);
  }

  /**
   * Screens pass the raw response body when the API refuses a call, e.g. { Success, Message }
   * from Security or { success, message } from HR: an object would show as "[object Object]".
   */
  private messageText(message: any): string {
    if (message && typeof message === 'object') {
      return this.apiMessage(message);
    }
    return typeof message === 'string' ? this.translateIfKey(message) : message;
  }

  private titleText(title: any, defaultKey: string): string {
    if (title == null || title === '') {
      return this.transloco.translate(defaultKey);
    }
    if (typeof title !== 'string') {
      return title;
    }
    const known = KNOWN_TITLES[title.trim().toLowerCase()];
    return known ? this.transloco.translate(known) : this.translateIfKey(title);
  }

  /** 'common.toast.saved' -> its text; any other string is shown as it is. */
  private translateIfKey(text: string): string {
    return this.hasKey(text) ? this.transloco.translate(text) : text;
  }

  /** True when the key exists in the active language or the English fallback (root or loaded scope). */
  private hasKey(key: string): boolean {
    if (!key || /\s/.test(key) || !key.includes('.')) {
      return false;
    }
    const active = this.transloco.getActiveLang();
    const fallback = this.transloco.config.fallbackLang;
    const inLang = (lang: unknown) =>
      typeof lang === 'string' && Object.prototype.hasOwnProperty.call(this.transloco.getTranslation(lang) ?? {}, key);
    return inLang(active) || inLang(fallback);
  }

  /** HttpErrorResponse -> its body (or nothing: its own message is a technical URL text). */
  private unwrap(response: unknown): ApiMessage | null {
    if (response instanceof HttpErrorResponse) {
      const body = response.error;
      return body && typeof body === 'object' ? (body as ApiMessage) : null;
    }
    return response && typeof response === 'object' ? (response as ApiMessage) : null;
  }
}
