import { Pipe, PipeTransform, inject } from '@angular/core';
import { LanguageService } from '@app/core/services/language.service';
import { localizedName } from './localized-name';

/**
 * Shows the Arabic name of an API row when the UI is Arabic and the Arabic name is filled in,
 * otherwise the English one:
 *
 *   {{ row | locName:'departmentName' }}   row.departmentNameAr || row.departmentName
 *   {{ item | locName }}                   item.nameAr / item.NameAr || item.name / item.Name
 *
 * Not pure: it follows the language signal (cheap property reads only).
 */
@Pipe({
  name: 'locName',
  standalone: true,
  pure: false,
})
export class LocNamePipe implements PipeTransform {
  private readonly language = inject(LanguageService);

  transform(row: unknown, field = 'name'): string {
    return localizedName(row, field, this.language.lang());
  }
}
