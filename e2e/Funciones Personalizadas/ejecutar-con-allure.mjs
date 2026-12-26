// Corre la suite y genera el reporte Allure, pasen o fallen las pruebas.
// Uso: node "Funciones Personalizadas/ejecutar-con-allure.mjs" [argumentos de playwright test]
//   p. ej. npm run test:allure -- --grep @smoke --project=escritorio
//
// No usamos `allure run -- playwright test`: en Windows (Allure 3.34) lanza el comando dos veces en
// paralelo y las corridas se pisan las evidencias (videos y trazas corruptas).
import { spawnSync } from 'node:child_process';
import { readFileSync, rmSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

// Ruta del CLI (campo "bin") de un paquete instalado.
// Se lee el package.json del disco: algunos paquetes (allure) no lo exponen en "exports"
function cli(paquete, nombre) {
  const carpeta = path.join(raiz, 'node_modules', paquete);
  const pkg = JSON.parse(readFileSync(path.join(carpeta, 'package.json'), 'utf8'));
  const bin = typeof pkg.bin === 'string' ? pkg.bin : pkg.bin[nombre];
  return path.join(carpeta, bin);
}

// El reporte Allure lleva la evidencia completa (traza, video y captura por paso) de toda prueba
process.env.EVIDENCIA ??= '1';

function ejecutar(script, args) {
  const { status } = spawnSync(process.execPath, [script, ...args], { cwd: raiz, stdio: 'inherit' });
  return status ?? 1;
}

// Cada corrida empieza sin resultados viejos (el historial de tendencias vive aparte, en allure-history.jsonl)
for (const carpeta of ['allure-results', 'allure-report', 'test-results']) {
  rmSync(path.join(raiz, carpeta), { recursive: true, force: true });
}

const generacion = ejecutar(cli('playwright-bdd', 'bddgen'), ['test']);
if (generacion !== 0) process.exit(generacion);

const pruebas = ejecutar(cli('@playwright/test', 'playwright'), ['test', ...process.argv.slice(2)]);
const reporte = ejecutar(cli('allure', 'allure'), ['generate']);
if (reporte === 0) console.log('\n📊 Reporte Allure listo. Ábrelo con: npm run allure:abrir\n');

// El código de salida es el de las pruebas (CI falla si falla una prueba, no por el reporte)
process.exit(pruebas !== 0 ? pruebas : reporte);
