import { expect } from '@playwright/test';
import { When, Then } from '../../Funciones Personalizadas/fixtures';
import { CategoriasApi } from '../../Servicios API/CategoriasApi';
import { cliente, respuestaActual } from './comunes-api.steps';

// Categorías por API (/categories)

When('elimino por API la categoría {string}', async ({ contexto }, nombre: string) => {
  const id = await new CategoriasApi(cliente(contexto)).idPorNombre(nombre);
  contexto.respuesta = await cliente(contexto).delete(`/categories/${id}`);
});

Then('la lista incluye las categorías:', async ({ contexto }, tabla) => {
  const lista = respuestaActual(contexto).body as { name: string; kind: string }[];
  for (const { nombre, tipo } of tabla.hashes() as { nombre: string; tipo: string }[]) {
    expect(lista, `Falta la categoría "${nombre}"`).toContainEqual(expect.objectContaining({ name: nombre, kind: tipo }));
  }
});

Then('la categoría {string} ya no está en mi lista', async ({ contexto }, nombre: string) => {
  const nombres = (await new CategoriasApi(cliente(contexto)).listar()).map((c) => c.name);
  expect(nombres).not.toContain(nombre);
});
