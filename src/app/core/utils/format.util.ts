/**
 * Formats a byte count as a human-readable string (e.g. 3_400_000 -> "3.4 MB").
 * Single implementation shared by FileUploadService, ExportService, and any
 * component displaying a size — per the "no duplicated code" principle.
 */
export function formatBytes(bytes: number): string {
  if (bytes === 0) {
    return '0 B';
  }
  const units = ['B', 'KB', 'MB', 'GB'];
  const exponent = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
  const value = bytes / Math.pow(1024, exponent);
  return `${value.toFixed(exponent === 0 ? 0 : 1)} ${units[exponent]}`;
}
