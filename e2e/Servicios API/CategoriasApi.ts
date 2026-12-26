import type { ClienteApi } from '../Funciones Personalizadas/api';

// Categorías por API (/categories). Las rutas viven aquí, nunca en los steps.

export type TipoCategoria = 'essential' | 'discretionary';

export interface Categoria {
  id: string;
  name: string;
  icon: string;
  color: string;
  kind: TipoCategoria;
}

export class CategoriasApi {
  constructor(private readonly cliente: ClienteApi) {}

  listar() {
    return this.cliente.preparar<Categoria[]>('GET', '/categories');
  }

  crear(datos: { name: string; kind?: TipoCategoria; icon?: string; color?: string }) {
    return this.cliente.preparar<Categoria>('POST', '/categories', datos);
  }

  /** Id de una categoría de la cuenta por su nombre (p. ej. una de las 13 por defecto) */
  async idPorNombre(nombre: string): Promise<string> {
    const categoria = (await this.listar()).find((c) => c.name.toLowerCase() === nombre.toLowerCase());
    if (!categoria) throw new Error(`La cuenta no tiene la categoría "${nombre}"`);
    return categoria.id;
  }
}
