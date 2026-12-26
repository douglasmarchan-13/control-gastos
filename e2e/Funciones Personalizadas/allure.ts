import type { TestInfo } from '@playwright/test';
import * as allure from 'allure-js-commons';

/**
 * Etiquetas de Allure para que el reporte se agrupe por lo que se lee en el .feature, no por el
 * archivo que genera bddgen: Proyecto (api | escritorio | celular) → Característica → Escenario.
 * titlePath = [archivo generado, Característica, (Esquema del escenario), título del escenario].
 */
export async function etiquetarEscenario(testInfo: TestInfo, tags: string[]): Promise<void> {
  const [, caracteristica = '', ...resto] = testInfo.titlePath;
  await allure.epic('Mis Gastos · E2E');
  await allure.feature(caracteristica);
  await allure.story(resto.join(' › '));
  await allure.parentSuite(testInfo.project.name);
  await allure.suite(caracteristica);
  // Los escenarios marcados @smoke son los críticos
  await allure.severity(tags.includes('@smoke') ? 'critical' : 'normal');
}
