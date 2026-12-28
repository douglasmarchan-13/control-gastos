# language: es
@api @empresas
Característica: El super administrador gestiona empresas y usuarios
  Regla (README, "Empresas y roles"): solo el super administrador crea empresas y usuarios. Cada empresa
  nace con 13 categorías. Suspender una empresa o desactivar a un usuario tiene efecto inmediato.

  Antecedentes:
    Dado que tengo una cuenta nueva

  @smoke
  Esquema del escenario: Un gerente no puede administrar empresas ni usuarios (<metodo> <ruta>)
    Cuando hago <metodo> a "<ruta>"
    Entonces el API responde 403

    Ejemplos:
      | metodo | ruta                                |
      | GET    | /admin/companies                    |
      | PATCH  | /admin/companies/{{empresa.id}}     |
      | GET    | /admin/companies/{{empresa.id}}/users |
      | PATCH  | /admin/users/{{cuenta.id}}          |

  Escenario: El nombre de la empresa no se repite aunque cambien las mayúsculas
    Dado que uso el API como super administrador
    Cuando envío un POST a "/admin/companies" con:
      """
      {"name":"EMPRESA DE PRUEBAS"}
      """
    Entonces el API responde 409
    Y el error dice "Ya existe una empresa con ese nombre"

  Escenario: No se repite un correo, ni siquiera en otra empresa
    Dado que otra persona tiene su propia cuenta
    Y que uso el API como super administrador
    Cuando envío un POST a "/admin/companies/{{otra.empresa.id}}/users" con:
      """
      {"name":"Duplicado","email":"{{cuenta.email}}","password":"Clave-12345","role":"employee"}
      """
    Entonces el API responde 409
    Y el error dice "Ya existe una cuenta con ese correo"

  Esquema del escenario: El usuario nuevo valida sus datos (<caso>)
    Dado que uso el API como super administrador
    Cuando envío un POST a "/admin/companies/{{empresa.id}}/users" con:
      """
      <cuerpo>
      """
    Entonces el API responde 400
    Y el error dice "<mensaje>"

    Ejemplos:
      | caso                    | cuerpo                                                                                                  | mensaje                                        |
      | contraseña corta        | {"name":"Ana","email":"ana.corta@pruebas.test","password":"123","role":"employee"}                      | La contraseña debe tener al menos 8 caracteres |
      | correo inválido         | {"name":"Ana","email":"ana","password":"Clave-12345","role":"employee"}                                 | El correo no es válido                         |
      | nombre de una letra     | {"name":"A","email":"ana.nombre@pruebas.test","password":"Clave-12345","role":"employee"}               | El nombre debe tener entre 2 y 100 caracteres  |
      | rol de super admin      | {"name":"Ana","email":"ana.super@pruebas.test","password":"Clave-12345","role":"super_admin"}           | El rol debe ser                                |
      | campo que no se permite | {"name":"Ana","email":"ana.extra@pruebas.test","password":"Clave-12345","role":"employee","admin":true} | property admin should not exist                |

  @smoke
  Escenario: Suspender una empresa corta las sesiones abiertas y conserva los datos
    Dado que registré un gasto de 50 en "Comida" el "2026-07-20" con la descripción "Pan"
    Y que uso el API como super administrador
    Cuando envío un PATCH a "/admin/companies/{{empresa.id}}" con:
      """
      {"active":false}
      """
    Entonces el API responde 200
    Cuando uso el API con mi cuenta
    Y consulto "/expenses"
    Entonces el API responde 401
    Cuando inicio sesión por API con mi correo y mi contraseña
    Entonces el API responde 403
    Y el error dice "Tu empresa está suspendida"
    Dado que uso el API como super administrador
    Cuando envío un PATCH a "/admin/companies/{{empresa.id}}" con:
      """
      {"active":true}
      """
    Y uso el API con mi cuenta
    Y consulto "/expenses"
    Entonces el API responde 200
    Y la lista tiene 1 elementos

  Escenario: Desactivar a un usuario le quita el acceso
    Dado que uso el API como super administrador
    Cuando envío un PATCH a "/admin/users/{{cuenta.id}}" con:
      """
      {"active":false}
      """
    Entonces el API responde 200
    Cuando uso el API con mi cuenta
    Y consulto "/me"
    Entonces el API responde 401
    Cuando inicio sesión por API con mi correo y mi contraseña
    Entonces el API responde 403
    Y el error dice "Tu usuario está desactivado"

  Escenario: Pasar a un gerente a registrador le quita los ingresos de inmediato
    Dado que uso el API como super administrador
    Cuando envío un PATCH a "/admin/users/{{cuenta.id}}" con:
      """
      {"role":"employee"}
      """
    Entonces el API responde 200
    Cuando uso el API con mi cuenta
    Y consulto "/incomes"
    Entonces el API responde 403
