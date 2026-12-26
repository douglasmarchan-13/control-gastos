# language: es
@api @sesion
Característica: Registro, inicio de sesión y rutas protegidas
  Regla (README, backend/src/auth y common/guards): todas las rutas piden un JWT, salvo las marcadas
  con @Public() (auth y health). Registrarse crea la cuenta con 13 categorías por defecto y devuelve
  accessToken y el usuario; el correo se guarda en minúsculas y sin espacios.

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

  @smoke @solo-lectura
  Escenario: Un token alterado no da acceso
    Dado que uso el API con un token con la firma alterada
    Cuando consulto "/me"
    Entonces el API responde 401

  @smoke
  Escenario: Registrarse devuelve la sesión y crea las 13 categorías por defecto
    Cuando me registro por API con un correo nuevo
    Entonces el API responde 201
    Y la respuesta trae un accessToken y el usuario con moneda "USD"
    Y la respuesta no trae ningún dato de la contraseña
    Y con ese token la cuenta tiene 13 categorías

  Escenario: No se puede registrar dos veces el mismo correo
    Dado que tengo una cuenta nueva
    Cuando me registro por API con el correo de mi cuenta
    Entonces el API responde 409
    Y el error dice "Ya existe una cuenta con ese correo"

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

  Esquema del escenario: El registro valida sus datos (<caso>)
    Dado que uso el API sin sesión
    Cuando envío un POST a "/auth/register" con:
      """
      <cuerpo>
      """
    Entonces el API responde 400
    Y el error dice "<mensaje>"

    Ejemplos:
      | caso                    | cuerpo                                                                                | mensaje                                        |
      | contraseña corta        | {"name":"Ana","email":"ana.corta@pruebas.test","password":"123"}                      | La contraseña debe tener al menos 8 caracteres |
      | correo inválido         | {"name":"Ana","email":"ana","password":"Clave-12345"}                                 | El correo no es válido                         |
      | nombre de una letra     | {"name":"A","email":"ana.nombre@pruebas.test","password":"Clave-12345"}               | name must be longer than or equal to 2         |
      | campo que no se permite | {"name":"Ana","email":"ana.extra@pruebas.test","password":"Clave-12345","admin":true} | property admin should not exist                |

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
