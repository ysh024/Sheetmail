/**
 * Replace all {{ColumnName}} or {{ ColumnName }} placeholders in a template with row values
 */
export function replaceTemplateVariables(
  template: string,
  rowData: Record<string, string | number | undefined | null>
): string {
  if (!template) return '';

  return template.replace(/\{\{\s*([^}]+)\s*\}\}/g, (match, rawKey) => {
    const key = rawKey.trim();
    // Direct match
    if (rowData[key] !== undefined && rowData[key] !== null) {
      return String(rowData[key]);
    }
    // Case-insensitive match
    const lowerKey = key.toLowerCase();
    const foundKey = Object.keys(rowData).find((k) => k.toLowerCase() === lowerKey);
    if (foundKey && rowData[foundKey] !== undefined && rowData[foundKey] !== null) {
      return String(rowData[foundKey]);
    }
    // If not found, retain the original tag
    return match;
  });
}
