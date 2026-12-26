import type { Page, TestInfo } from '@playwright/test';

/**
 * Adjunta una captura de pantalla a la prueba (Allure la muestra en el paso o hook donde se tomó).
 * Nunca hace fallar la prueba: si la página ya se cerró, no adjunta nada.
 */
export async function adjuntarCaptura(page: Page, testInfo: TestInfo, nombre: string): Promise<void> {
  if (page.isClosed()) return;
  try {
    const body = await page.screenshot({ fullPage: true, animations: 'disabled' });
    await testInfo.attach(`📸 ${nombre}`, { body, contentType: 'image/png' });
  } catch {
    // Sin captura (p. ej. navegación en curso): la evidencia final y el video siguen disponibles
  }
}
