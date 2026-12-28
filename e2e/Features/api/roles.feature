# language: es
@api @roles
Característica: Qué puede hacer cada rol dentro de una empresa
  Regla (README, "Empresas y roles"): el gerente registra ingresos y gastos y ve todo lo de su empresa;
  el registrador solo registra gastos y ve únicamente los suyos. El super administrador no ve movimientos.

  Antecedentes:
    Dado que uso el API con una cuenta nueva
    Y que mi empresa tiene un registrador
    Y que registré un gasto de 50 en "Comida" el "2026-07-20" con la descripción "Gasto del gerente"
    Y que registré un ingreso de 1000 el "2026-07-16" con la descripción "Venta"
    Y que el registrador registró un gasto de 20 en "Transporte" el "2026-07-20" con la descripción "Taxi"

  @smoke
  Escenario: El registrador solo ve los gastos que registró
    Cuando uso el API con la cuenta del registrador
    Y consulto "/expenses"
    Entonces el API responde 200
    Y las descripciones de la lista son, en orden:
      | Taxi |

  @smoke
  Escenario: El gerente ve los gastos de toda la empresa y quién los registró
    Cuando consulto "/expenses"
    Entonces el API responde 200
    Y las descripciones de la lista son, en orden:
      | Taxi              |
      | Gasto del gerente |
    Y la respuesta contiene:
      | campo            | valor             |
      | 0.createdBy.name | Rita Registradora |
      | 1.createdBy.name | Prueba E2E        |
    Y la respuesta no trae ningún dato de la contraseña

  Escenario: El reporte del gerente suma los gastos del registrador
    Cuando consulto el reporte de la quincena del "2026-07-20" con hoy "2026-07-20"
    Entonces el API responde 200
    Y la respuesta contiene:
      | campo           | valor |
      | totals.income   | 1000  |
      | totals.expenses | 70    |

  Esquema del escenario: Los gastos del gerente no existen para el registrador (<metodo>)
    Cuando uso el API con la cuenta del registrador
    Y hago <metodo> a "/expenses/{{gasto.id}}"
    Entonces el API responde 404
    Y el error dice "Gasto no encontrado"

    Ejemplos:
      | metodo |
      | GET    |
      | PATCH  |
      | DELETE |

  @smoke
  Esquema del escenario: El registrador no accede a ingresos, reportes ni administración (<metodo> <ruta>)
    Cuando uso el API con la cuenta del registrador
    Y hago <metodo> a "<ruta>"
    Entonces el API responde 403
    Y el error dice "No tienes permiso para esta acción"

    Ejemplos:
      | metodo | ruta                             |
      | GET    | /incomes                         |
      | GET    | /incomes/{{ingreso.id}}          |
      | PATCH  | /incomes/{{ingreso.id}}          |
      | DELETE | /incomes/{{ingreso.id}}          |
      | GET    | /reports/fortnight               |
      | GET    | /reports/history                 |
      | PATCH  | /categories/{{gasto.categoryId}} |
      | DELETE | /categories/{{gasto.categoryId}} |
      | GET    | /admin/companies                 |

  Escenario: El registrador no puede registrar ingresos
    Cuando uso el API con la cuenta del registrador
    Y envío un POST a "/incomes" con:
      """
      {"amount":10,"description":"Intento","date":"2026-07-20"}
      """
    Entonces el API responde 403

  Escenario: El registrador puede corregir y eliminar su propio gasto
    Cuando uso el API con la cuenta del registrador
    Y envío un PATCH a "/expenses/{{gastoRegistrador.id}}" con:
      """
      {"amount":25}
      """
    Entonces el API responde 200
    Y la respuesta contiene:
      | campo  | valor |
      | amount | 25    |
    Cuando envío un DELETE a "/expenses/{{gastoRegistrador.id}}"
    Entonces el API responde 204

  Escenario: El gerente edita un gasto del registrador sin quitarle la autoría
    Cuando envío un PATCH a "/expenses/{{gastoRegistrador.id}}" con:
      """
      {"amount":22}
      """
    Entonces el API responde 200
    Y la respuesta contiene:
      | campo          | valor              |
      | amount         | 22                 |
      | createdBy.id   | {{registrador.id}} |

  Escenario: El registrador no puede cambiar la moneda de la empresa
    Cuando uso el API con la cuenta del registrador
    Y envío un PATCH a "/me" con:
      """
      {"currency":"EUR"}
      """
    Entonces el API responde 403

  Esquema del escenario: El super administrador no ve los movimientos de las empresas (<ruta>)
    Dado que uso el API como super administrador
    Cuando consulto "<ruta>"
    Entonces el API responde 403

    Ejemplos:
      | ruta                    |
      | /expenses               |
      | /expenses/{{gasto.id}}  |
      | /incomes                |
      | /categories             |
      | /reports/fortnight      |
