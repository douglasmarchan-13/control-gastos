import type { ClienteApi } from '../Funciones Personalizadas/api';

// Perfil (/me) y sesión (/auth) por API.

export class PerfilApi {
  constructor(private readonly cliente: ClienteApi) {}

  yo() {
    return this.cliente.get('/me');
  }

  cambiarMoneda(moneda: string) {
    return this.cliente.preparar('PATCH', '/me', { currency: moneda });
  }

  iniciarSesion(email: string, password: string) {
    return this.cliente.post('/auth/login', { email, password });
  }

  registrar(datos: { name: string; email: string; password: string }) {
    return this.cliente.post('/auth/register', datos);
  }
}
