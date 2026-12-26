import type { APIRequestContext } from '@playwright/test';
import type { Ambiente } from '../Ambientes/ambientes';

let disponible: boolean | undefined;

/** Comprueba (una vez por worker) que el API responde; si no, falla con instrucciones claras */
export async function verificarBackend(request: APIRequestContext, ambiente: Ambiente): Promise<void> {
  if (disponible === undefined) {
    try {
      const respuesta = await request.get(`${ambiente.apiUrl}/health`, { timeout: 5_000 });
      disponible = respuesta.ok();
    } catch {
      disponible = false;
    }
  }
  if (!disponible) {
    throw new Error(
      `El API no responde en ${ambiente.apiUrl}. En local Playwright la levanta sola (scripts/api-de-pruebas.mjs): ` +
        'revisa que PostgreSQL esté arriba (npm run db:up desde la raíz) y que exista backend/.env.',
    );
  }
}
