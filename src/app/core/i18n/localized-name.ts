/**
 * The Arabic twin of an API name field when the UI is Arabic and the twin is filled in, otherwise
 * the English field. Contract: every name column `x` has an Arabic twin `xAr` (camelCase for HR,
 * PascalCase for Security): name/nameAr, departmentName/departmentNameAr, Name/NameAr, ...
 *
 *   localizedName(row, 'departmentName', 'ar') -> row.departmentNameAr || row.departmentName
 *   localizedName(menu, 'name', 'ar')          -> menu.NameAr || menu.Name   (PascalCase found too)
 */
export function localizedName(row: unknown, field = 'name', lang: string = 'en'): string {
  if (row == null || typeof row !== 'object') {
    return '';
  }
  const record = row as Record<string, unknown>;
  const english = readField(record, field);
  if (lang === 'ar') {
    const arabic = readField(record, `${field}Ar`);
    if (arabic != null && String(arabic).trim() !== '') {
      return String(arabic);
    }
  }
  return english == null ? '' : String(english);
}

/** field as given, else the same name in camelCase / PascalCase. */
function readField(record: Record<string, unknown>, field: string): unknown {
  if (field in record) {
    return record[field];
  }
  const camel = field.charAt(0).toLowerCase() + field.slice(1);
  if (camel in record) {
    return record[camel];
  }
  const pascal = field.charAt(0).toUpperCase() + field.slice(1);
  return pascal in record ? record[pascal] : undefined;
}
