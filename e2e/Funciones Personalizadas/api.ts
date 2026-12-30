import type { APIRequestContext, APIResponse } from '@playwright/test';
import type { Ambiente } from '../Ambientes/ambientes';

// Cliente HTTP del API de Mis Gastos. Prueba desde fuera: lo que importa es el código de respuesta
// y el JSON, nunca la base de datos.

export interface RespuestaApi {
  status: number;
  /** JSON ya leído; null si la respuesta no trae cuerpo JSON (p. ej. un 204) */
  body: any;
  contentType: string;
  ruta: string;
  metodo: string;
}

type Query = Record<string, string | number | boolean | undefined>;

export class ClienteApi {
  constructor(
    private readonly request: APIRequestContext,
    private readonly ambiente: Ambiente,
    /** JWT de la sesión; sin token = petición anónima */
    readonly token?: string,
  ) {}

  /** Mismo cliente con otro token (p. ej. uno alterado) */
  conToken(token?: string): ClienteApi {
    return new ClienteApi(this.request, this.ambiente, token);
  }

  get(ruta: string, query?: Query) {
    return this.enviar('GET', ruta, undefined, query);
  }

  post(ruta: string, data?: unknown) {
    return this.enviar('POST', ruta, data);
  }

  put(ruta: string, data?: unknown) {
    return this.enviar('PUT', ruta, data);
  }

  patch(ruta: string, data?: unknown) {
    return this.enviar('PATCH', ruta, data);
  }

  delete(ruta: string) {
    return this.enviar('DELETE', ruta);
  }

  /** Igual que get/post, pero falla si no responde 2xx: para preparar los datos de un escenario */
  async preparar<T = any>(metodo: 'GET' | 'POST' | 'PUT' | 'PATCH', ruta: string, data?: unknown, query?: Query): Promise<T> {
    const r = await this.enviar(metodo, ruta, data, query);
    if (r.status < 200 || r.status >= 300) {
      throw new Error(`${metodo} ${ruta} respondió ${r.status} al preparar los datos: ${JSON.stringify(r.body)?.slice(0, 300)}`);
    }
    return r.body as T;
  }

  private async enviar(metodo: string, ruta: string, data?: unknown, query?: Query): Promise<RespuestaApi> {
    const params: Record<string, string> = {};
    for (const [k, v] of Object.entries(query ?? {})) if (v !== undefined) params[k] = String(v);
    const url = `${this.ambiente.apiUrl}${ruta.startsWith('/') ? ruta : `/${ruta}`}`;
    const headers: Record<string, string> = {};
    if (this.token) headers.authorization = `Bearer ${this.token}`;

    const respuesta = await this.request.fetch(url, {
      method: metodo,
      params,
      headers,
      data,
      failOnStatusCode: false,
      timeout: 15_000,
    });
    return leerRespuesta(respuesta, metodo, ruta);
  }
}

async function leerRespuesta(r: APIResponse, metodo: string, ruta: string): Promise<RespuestaApi> {
  const contentType = r.headers()['content-type'] ?? '';
  const buffer = await r.body();
  let body: any = null;
  if (contentType.includes('json') && buffer.length) {
    try {
      body = JSON.parse(buffer.toString('utf8'));
    } catch {
      body = null;
    }
  }
  return { status: r.status(), body, contentType, ruta, metodo };
}

/** Mensajes de error tal como los manda Nest: string o lista (errores de validación) */
export function mensajesDeError(respuesta: RespuestaApi): string[] {
  const m = respuesta.body?.message;
  if (Array.isArray(m)) return m.map(String);
  return m === undefined || m === null ? [] : [String(m)];
}

/** Lee un valor del JSON con una ruta tipo "totals.income" o "topExpenses.0.amount" */
export function valorEn(objeto: unknown, ruta: string): unknown {
  return ruta.split('.').reduce<any>((o, k) => o?.[k], objeto);
}

/** Recorre un JSON y junta todas las llaves (para revisar que un dato sensible no viaje) */
export function llavesDe(valor: unknown, acumulado = new Set<string>()): Set<string> {
  if (Array.isArray(valor)) valor.forEach((v) => llavesDe(v, acumulado));
  else if (valor && typeof valor === 'object') {
    for (const [k, v] of Object.entries(valor)) {
      acumulado.add(k);
      llavesDe(v, acumulado);
    }
  }
  return acumulado;
}
