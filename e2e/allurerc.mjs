import { defineConfig } from 'allure';

// Configuración del reporte Allure 3 (CLI en Node: no necesita Java)
export default defineConfig({
  name: 'Mis Gastos · Pruebas E2E',
  output: './allure-report',
  resultsDir: './allure-results',
  // Historial entre corridas (tendencias, pruebas inestables); el archivo no se sube al repositorio
  historyPath: './allure-history.jsonl',
  historyLimit: 20,
  plugins: {
    awesome: {
      options: {
        reportName: 'Mis Gastos · Pruebas E2E',
        reportLanguage: 'es',
        singleFile: false,
        // Proyecto (api | escritorio | celular) → Característica
        groupBy: ['parentSuite', 'suite'],
      },
    },
  },
});
