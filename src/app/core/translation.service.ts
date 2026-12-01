import { Injectable, signal, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, catchError, of, tap } from 'rxjs';

export type SupportedLanguage = 'en' | 'da';

@Injectable({
  providedIn: 'root'
})
export class TranslationService {
  private http = inject(HttpClient);

  private currentLangSignal = signal<SupportedLanguage>('da');
  public currentLang = this.currentLangSignal.asReadonly();

  /** Bumped when dictionaries change so zoneless templates re-render. */
  private dictionaryVersionSignal = signal(0);
  public dictionaryVersion = this.dictionaryVersionSignal.asReadonly();

  private translations: Record<SupportedLanguage, any> = {
    en: {},
    da: {}
  };

  public isLoaded = signal<boolean>(false);

  constructor() {
    let initialLang: SupportedLanguage = 'da';
    if (typeof window !== 'undefined' && window.localStorage) {
      const saved = localStorage.getItem('app_lang') as SupportedLanguage;
      if (saved === 'en' || saved === 'da') {
        initialLang = saved;
      }
    }
    this.currentLangSignal.set(initialLang);
    this.syncDocumentLang(initialLang);

    this.fetchJson(initialLang).subscribe(() => this.isLoaded.set(true));
    // Prefetch English so missing-key fallback works after first paint
    if (initialLang !== 'en') {
      this.fetchJson('en').subscribe();
    }
  }

  public setLanguage(lang: SupportedLanguage): Observable<any> {
    this.currentLangSignal.set(lang);
    this.syncDocumentLang(lang);
    if (typeof window !== 'undefined' && window.localStorage) {
      localStorage.setItem('app_lang', lang);
    }
    return this.fetchJson(lang);
  }

  private syncDocumentLang(lang: SupportedLanguage) {
    if (typeof document !== 'undefined') {
      document.documentElement.lang = lang;
    }
  }

  private fetchJson(lang: SupportedLanguage): Observable<any> {
    return this.http.get<any>(`/i18n/${lang}.json?v=${Date.now()}`).pipe(
      tap((data) => {
        if (data && typeof data === 'object') {
          this.translations[lang] = data;
          this.dictionaryVersionSignal.update((v) => v + 1);
        }
      }),
      catchError(() => of(this.translations[lang]))
    );
  }

  public translate(pathKey: string, params?: Record<string, string | number>): string {
    if (!pathKey) return '';

    const lang = this.currentLangSignal();
    const activeDict = this.translations[lang] || this.translations['en'];

    const parts = pathKey.split('.');
    let current: any = activeDict;
    let found = true;

    for (const part of parts) {
      if (current && typeof current === 'object' && part in current) {
        current = current[part];
      } else {
        found = false;
        break;
      }
    }

    if (!found || typeof current !== 'string') {
      let fallbackCurrent: any = this.translations['en'];
      let fallbackFound = true;
      for (const part of parts) {
        if (fallbackCurrent && typeof fallbackCurrent === 'object' && part in fallbackCurrent) {
          fallbackCurrent = fallbackCurrent[part];
        } else {
          fallbackFound = false;
          break;
        }
      }
      if (fallbackFound && typeof fallbackCurrent === 'string') {
        current = fallbackCurrent;
        found = true;
      }
    }

    let val = found && typeof current === 'string'
      ? current
      : (activeDict?.[pathKey] !== undefined ? activeDict[pathKey] : pathKey);

    if (params && typeof val === 'string') {
      Object.keys(params).forEach(pKey => {
        val = val.replace(new RegExp(`{{${pKey}}}`, 'g'), String(params[pKey]));
      });
    }

    return val;
  }
}
