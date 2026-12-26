import { AfterStep, Before } from '../Funciones Personalizadas/fixtures';
import { verificarBackend } from '../Funciones Personalizadas/backend';
import { adjuntarCaptura } from '../Funciones Personalizadas/evidencias';
import { etiquetarEscenario } from '../Funciones Personalizadas/allure';

// Etiquetas del reporte Allure (Característica, escenario, severidad) en todos los escenarios
Before(async ({ $testInfo, $tags }) => {
  await etiquetarEscenario($testInfo, $tags);
});

// Todos los escenarios usan el API (aunque sea para preparar datos): si no responde, fallan de
// inmediato con un mensaje claro, en lugar de esperar al timeout de un localizador.
Before(async ({ request, ambiente }) => {
  await verificarBackend(request, ambiente);
});

// Evidencia por paso de pantalla: una captura al terminar cada Dado/Cuando/Entonces, solo con
// EVIDENCIA=1 (test:allure). Es lo más lento de la UI; sin ella, si una prueba falla, la traza de
// Playwright ya trae el estado de la página en cada acción.
// Los escenarios @api no abren navegador: pedir `page` aquí lo abriría solo para la captura.
AfterStep({ tags: 'not @api' }, async ({ page, $step, $testInfo }) => {
  if (!process.env.EVIDENCIA) return;
  await adjuntarCaptura(page, $testInfo, $step.title);
});

// Evidencia por paso del API: la última respuesta (método, ruta, código y cuerpo recortado)
AfterStep({ tags: '@api' }, async ({ contexto, $step, $testInfo }) => {
  const r = contexto.respuesta;
  if (!r) return;
  const cuerpo = r.body === null ? `(${r.contentType || 'sin cuerpo'})` : JSON.stringify(r.body, null, 2).slice(0, 4_000);
  await $testInfo.attach(`🌐 ${$step.title}`, {
    body: `${r.metodo} ${r.ruta}\n${r.status}\n\n${cuerpo}`,
    contentType: 'text/plain',
  });
});
