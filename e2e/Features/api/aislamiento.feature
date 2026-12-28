# language: es
@api @aislamiento
Característica: Cada empresa solo ve sus propios datos
  Regla (README, "Aislamiento por empresa"): cada consulta filtra por la empresa de quien la hace; un
  gasto, ingreso o categoría de otra empresa responde 404, como si no existiera.

  Antecedentes:
    Dado que uso el API con una cuenta nueva
    Y que registré un gasto de 50 en "Comida" el "2026-07-20" con la descripción "Gasto privado"
    Y que registré un ingreso de 1000 el "2026-07-16" con la descripción "Salario privado"
    Y que otra persona tiene su propia cuenta
    Y que uso el API con la cuenta de la otra persona

  @smoke
  Esquema del escenario: La otra persona no ve mis movimientos en sus listas (<ruta>)
    Cuando consulto "<ruta>"
    Entonces el API responde 200
    Y la lista tiene 0 elementos

    Ejemplos:
      | ruta      |
      | /expenses |
      | /incomes  |

  Esquema del escenario: La otra persona no puede abrir, editar ni eliminar lo mío (<metodo> <ruta>)
    Cuando hago <metodo> a "<ruta>"
    Entonces el API responde 404
    Y el error dice "<mensaje>"

    Ejemplos:
      | metodo | ruta                            | mensaje                 |
      | GET    | /expenses/{{gasto.id}}          | Gasto no encontrado     |
      | PATCH  | /expenses/{{gasto.id}}          | Gasto no encontrado     |
      | DELETE | /expenses/{{gasto.id}}          | Gasto no encontrado     |
      | GET    | /incomes/{{ingreso.id}}         | Ingreso no encontrado   |
      | DELETE | /incomes/{{ingreso.id}}         | Ingreso no encontrado   |
      | PATCH  | /categories/{{gasto.categoryId}} | Categoría no encontrada |
      | DELETE | /categories/{{gasto.categoryId}} | Categoría no encontrada |

  Escenario: La otra persona no puede registrar un gasto en mi categoría
    Cuando envío un POST a "/expenses" con:
      """
      {"amount":10,"description":"Intento","date":"2026-07-20","categoryId":"{{gasto.categoryId}}"}
      """
    Entonces el API responde 404
    Y el error dice "Categoría no encontrada"

  Escenario: El reporte de la otra persona no incluye mis movimientos
    Cuando consulto el reporte de la quincena del "2026-07-20" con hoy "2026-07-20"
    Entonces el API responde 200
    Y la respuesta contiene:
      | campo           | valor |
      | totals.income   | 0     |
      | totals.expenses | 0     |
      | totals.count    | 0     |

  Escenario: Lo que intentó la otra persona no cambió mi gasto
    Cuando hago DELETE a "/expenses/{{gasto.id}}"
    Y uso el API con mi cuenta
    Y consulto "/expenses/{{gasto.id}}"
    Entonces el API responde 200
    Y la respuesta contiene:
      | campo       | valor         |
      | description | Gasto privado |
      | amount      | 50            |
