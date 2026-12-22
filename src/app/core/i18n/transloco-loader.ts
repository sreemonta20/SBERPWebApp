import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Translation, TranslocoLoader } from '@jsverse/transloco';
import { Observable } from 'rxjs';

/**
 * Loads src/assets/i18n/<lang>.json and, for a scope, src/assets/i18n/<scope>/<lang>.json.
 * The URL is relative to <base href>: in the browser it is fetched from the site; on the server
 * (prerendering the auth pages) Angular resolves it against the page URL and serves the file from
 * the build output, so the same loader works on both platforms.
 */
@Injectable({ providedIn: 'root' })
export class TranslocoHttpLoader implements TranslocoLoader {
  private readonly http = inject(HttpClient);

  getTranslation(path: string): Observable<Translation> {
    return this.http.get<Translation>(`assets/i18n/${path}.json`);
  }
}
