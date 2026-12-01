import { Pipe, PipeTransform, inject } from '@angular/core';
import { TranslationService } from './translation.service';

@Pipe({
  name: 'translate',
  standalone: true,
  pure: false // Pure: false ensures templates immediately react when language changes
})
export class TranslatePipe implements PipeTransform {
  private translationService = inject(TranslationService);

  transform(key: string, params?: Record<string, string | number>): string {
    // Read signals so zoneless change detection re-evaluates on language or dictionary updates
    this.translationService.currentLang();
    this.translationService.dictionaryVersion();
    return this.translationService.translate(key, params);
  }
}
