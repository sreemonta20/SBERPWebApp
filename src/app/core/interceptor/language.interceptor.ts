// language.interceptor.ts
import { inject } from '@angular/core';
import { HttpEvent, HttpHandlerFn, HttpInterceptorFn, HttpRequest } from '@angular/common/http';
import { Observable } from 'rxjs';

import { LanguageService } from '../services/language.service';
import { gatewayUrl } from '@environments/environment';

/**
 * Tells our API which language to answer in (messages, Arabic names first in search / sort):
 * Accept-Language: en | ar. Same "own API only" rule as AuthReqInterceptor: no other host gets it.
 */
export const LanguageInterceptor: HttpInterceptorFn = (
  req: HttpRequest<any>,
  next: HttpHandlerFn
): Observable<HttpEvent<any>> => {
  if (!req.url.startsWith(gatewayUrl) || req.headers.has('Accept-Language')) {
    return next(req);
  }
  const lang = inject(LanguageService).lang();
  return next(req.clone({ setHeaders: { 'Accept-Language': lang } }));
};
