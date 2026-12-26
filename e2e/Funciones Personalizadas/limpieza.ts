import { rmSync } from 'node:fs';
import path from 'node:path';

// globalSetup: corre una sola vez al inicio de cada `playwright test` (no en cada worker).
// Borra los resultados crudos de Allure de corridas anteriores, que si no se acumulan sin límite
// (cientos de MB) y hacen más lento escribir y generar el reporte. Playwright ya limpia solo su
// carpeta de salida (test-results/ o la de --output). El historial de tendencias vive aparte, en
// allure-history.jsonl, y no se toca.
export default function limpiarResultados(): void {
  rmSync(path.join(__dirname, '..', 'allure-results'), { recursive: true, force: true });
}
