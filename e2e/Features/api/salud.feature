# language: es
@api @salud
Característica: Estado del API
  Regla (README): GET /api/health es pública y confirma que la API y la base de datos responden.

  @smoke @solo-lectura
  Escenario: El API y la base de datos responden
    Dado que uso el API sin sesión
    Cuando consulto "/health"
    Entonces el API responde 200
    Y la respuesta contiene:
      | campo  | valor |
      | status | ok    |
