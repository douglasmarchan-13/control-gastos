/**
 * Límite de peticiones por minuto leído de una variable de entorno (THROTTLE_LIMIT,
 * THROTTLE_AUTH_LIMIT). Se evalúa en cada petición, así que respeta lo que cargue
 * ConfigModule desde .env. Sin la variable se usa el valor por defecto de producción.
 * La API que levantan las pruebas E2E (e2e/) los sube para que la suite no reciba 429.
 */
export const throttleLimit = (variable: string, fallback: number) => () => {
  const value = Number(process.env[variable]);
  return Number.isInteger(value) && value > 0 ? value : fallback;
};
