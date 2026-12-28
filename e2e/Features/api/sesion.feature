# language: es
@api @sesion
Característica: Inicio de sesión, perfil y rutas protegidas
  Regla (README, backend/src/auth y common/guards): todas las rutas piden un JWT, salvo las marcadas
  con @Public() (login y health). No hay registro público: las cuentas las crea el super administrador.
  El correo se guarda en minúsculas y sin espacios.

  @smoke @solo-lectura
  Esquema del escenario: Sin sesión las rutas privadas responden 401
    Dado que uso el API sin sesión
    Cuando consulto "<ruta>"
    Entonces el API responde 401

    Ejemplos:
      | ruta               |
      | /me                |
      | /categories        |
      | /expenses          |
      | /incomes           |
      | /reports/fortnight |
      | /reports/history   |
      | /admin/companies   |

  @smoke @solo-lectura
  Escenario: Un token alterado no da acceso
    Dado que uso el API con un token con la firma alterada
    Cuando consulto "/me"
    Entonces el API responde 401

  Escenario: El correo no distingue mayúsculas ni espacios al iniciar sesión
    Dado que tengo una cuenta nueva
    Cuando inicio sesión por API con mi correo en mayúsculas y con espacios
    Entonces el API responde 200
    Y la sesión es de mi cuenta

  Escenario: Una contraseña incorrecta responde 401
    Dado que tengo una cuenta nueva
    Cuando inicio sesión por API con mi correo y otra contraseña
    Entonces el API responde 401
    Y el error dice "Correo o contraseña incorrectos"

  Escenario: /me devuelve mi perfil sin datos de la contraseña
    Dado que uso el API con una cuenta nueva
    Cuando consulto "/me"
    Entonces el API responde 200
    Y la respuesta es de mi cuenta
    Y la respuesta no trae ningún dato de la contraseña

  Esquema del escenario: El perfil valida la moneda (<moneda>)
    Dado que uso el API con una cuenta nueva
    Cuando envío un PATCH a "/me" con:
      """
      {"currency":"<moneda>"}
      """
    Entonces el API responde <codigo>

    Ejemplos:
      | moneda | codigo |
      | EUR    | 200    |
      | MXN    | 200    |
      | XYZ    | 400    |
      | euro   | 400    |

  @smoke
  Escenario: Cambiar solo la moneda conserva el resto del perfil en la respuesta
    Dado que uso el API con una cuenta nueva
    Cuando envío un PATCH a "/me" con:
      """
      {"currency":"EUR"}
      """
    Entonces el API responde 200
    Y la respuesta es de mi cuenta
    Y la respuesta contiene:
      | campo    | valor |
      | currency | EUR   |

  @solo-lectura
  Escenario: El registro público no existe
    Dado que uso el API sin sesión
    Cuando envío un POST a "/auth/register" con:
      """
      {"name":"Ana","email":"ana@pruebas.test","password":"Clave-12345"}
      """
    Entonces el API responde 404

  @smoke
  Escenario: Iniciar sesión devuelve el rol, la empresa y la moneda
    Dado que tengo una cuenta nueva
    Cuando inicio sesión por API con mi correo y mi contraseña
    Entonces el API responde 200
    Y la sesión es de mi cuenta
    Y la respuesta no trae ningún dato de la contraseña
    Y la respuesta contiene:
      | campo             | valor          |
      | user.role         | manager        |
      | user.currency     | USD            |
      | user.company.name | {{empresa.nombre}} |
