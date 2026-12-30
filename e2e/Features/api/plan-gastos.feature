# language: es
@api @plan-gastos
Característica: Plan de gastos: límite máximo por categoría
  Regla (backend/src/budgets): cada categoría puede tener un máximo, como % de los ingresos del periodo o
  como monto fijo por quincena. Va bien por debajo del 80 %, está cerca del 80 al 100 % y se pasa después
  del 100 %. Un monto fijo cuenta doble en un mes y en proporción a los días en un rango libre.

  Antecedentes:
    Dado que uso el API con una cuenta nueva

  @smoke
  Escenario: Porcentaje del ingreso y monto fijo, de la categoría más comprometida a la más holgada
    Dado que registré un ingreso de 1000 el "2026-07-16" con la descripción "Salario"
    Y que registré los gastos:
      | monto | categoria  | fecha      | descripcion |
      | 100   | Comida     | 2026-07-17 | Mercado     |
      | 90    | Transporte | 2026-07-18 | Gasolina    |
      | 130   | Ocio       | 2026-07-19 | Concierto   |
      | 999   | Comida     | 2026-07-05 | Otra quincena |
    Y que puse los límites:
      | categoria  | tipo    | valor |
      | Comida     | percent | 20    |
      | Transporte | amount  | 100   |
      | Ocio       | percent | 10    |
    Cuando consulto "/budgets?date=2026-07-20"
    Entonces el API responde 200
    Y la lista del plan tiene 14 categorías
    Y la respuesta contiene:
      | campo             | valor      |
      | period.start      | 2026-07-16 |
      | income            | 1000       |
      | totals.limit      | 400        |
      | totals.spent      | 320        |
      | items.0.name      | Ocio       |
      | items.0.limit     | 100        |
      | items.0.remaining | -30        |
      | items.0.status    | over       |
      | items.1.name      | Transporte |
      | items.1.ratio     | 0.9        |
      | items.1.status    | near       |
      | items.2.name      | Comida     |
      | items.2.limit     | 200        |
      | items.2.status    | ok         |
      | items.3.status    | none       |
      | items.3.limit     | null       |

  Esquema del escenario: Umbrales del estado (gasto de <gasto> con máximo de 100)
    Dado que registré un gasto de <gasto> en "Comida" el "2026-07-20" con la descripción "Compra"
    Y que puse los límites:
      | categoria | tipo   | valor |
      | Comida    | amount | 100   |
    Cuando consulto "/budgets?date=2026-07-20"
    Entonces la respuesta contiene:
      | campo          | valor    |
      | items.0.status | <estado> |

    Ejemplos:
      | gasto  | estado |
      | 79.99  | ok     |
      | 80     | near   |
      | 100    | near   |
      | 100.01 | over   |

  Esquema del escenario: El monto fijo es por quincena (<consulta>)
    Dado que puse los límites:
      | categoria | tipo   | valor |
      | Comida    | amount | 150   |
    Cuando consulto "/budgets?<consulta>"
    Entonces el API responde 200
    Y la respuesta contiene:
      | campo         | valor    |
      | items.0.limit | <limite> |

    Ejemplos:
      | consulta                                   | limite |
      | type=fortnight&date=2026-07-20             | 150    |
      | type=month&date=2026-07-20                 | 300    |
      | type=range&from=2026-07-01&to=2026-07-05   | 50     |

  Escenario: Un porcentaje sin ingresos no se puede calcular
    Dado que registré un gasto de 50 en "Comida" el "2026-07-20" con la descripción "Pan"
    Y que puse los límites:
      | categoria | tipo    | valor |
      | Comida    | percent | 20    |
    Cuando consulto "/budgets?date=2026-07-20"
    Entonces la respuesta contiene:
      | campo          | valor     |
      | items.0.status | no-income |
      | items.0.limit  | null      |
      | totals.limit   | 0         |

  Escenario: Cambiar un límite lo reemplaza y quitarlo deja la categoría sin límite
    Dado que puse los límites:
      | categoria | tipo    | valor |
      | Comida    | percent | 20    |
      | Comida    | amount  | 80.5  |
    Cuando consulto "/budgets?date=2026-07-20"
    Entonces la respuesta contiene:
      | campo               | valor  |
      | items.0.budget.type | amount |
      | items.0.limit       | 80.5   |
      | items.1.status      | none   |
    Cuando envío un DELETE a "/budgets/{{categorias.Comida}}"
    Entonces el API responde 204
    Cuando consulto "/budgets?date=2026-07-20"
    Entonces la respuesta contiene:
      | campo          | valor |
      | items.0.status | none  |

  Escenario: Eliminar una categoría elimina su límite
    Dado que creé la categoría "Mascotas"
    Y que puse los límites:
      | categoria | tipo   | valor |
      | Mascotas  | amount | 50    |
    Cuando envío un DELETE a "/categories/{{categoria.id}}"
    Entonces el API responde 204
    Cuando consulto "/budgets?date=2026-07-20"
    Entonces el API responde 200
    Y la lista del plan tiene 14 categorías

  Esquema del escenario: Límites inválidos (<cuerpo>)
    Dado que conozco las categorías de mi cuenta
    Cuando envío un PUT a "/budgets/{{categorias.Comida}}" con:
      """
      <cuerpo>
      """
    Entonces el API responde 400
    Y el error dice "<mensaje>"

    Ejemplos:
      | cuerpo                            | mensaje                                   |
      | {"type":"percent","value":100.01} | El porcentaje no puede ser mayor a 100    |
      | {"type":"amount","value":0}       | El límite debe ser mayor a 0              |
      | {"type":"amount","value":1.234}   | El límite debe tener máximo 2 decimales   |
      | {"type":"otro","value":10}        | El tipo de límite debe ser percent o amount |

  @smoke
  Escenario: Otra empresa no ve ni cambia mis límites
    Dado que puse los límites:
      | categoria | tipo   | valor |
      | Comida    | amount | 100   |
    Y que otra persona tiene su propia cuenta
    Y que uso el API con la cuenta de la otra persona
    Cuando consulto "/budgets?date=2026-07-20"
    Entonces la respuesta contiene:
      | campo          | valor |
      | items.0.status | none  |
    Cuando envío un PUT a "/budgets/{{categorias.Comida}}" con:
      """
      {"type":"amount","value":1}
      """
    Entonces el API responde 404
    Cuando envío un DELETE a "/budgets/{{categorias.Comida}}"
    Entonces el API responde 404

  Escenario: El registrador no accede al plan de gastos
    Dado que conozco las categorías de mi cuenta
    Y que mi empresa tiene un registrador
    Cuando uso el API con la cuenta del registrador
    Y consulto "/budgets"
    Entonces el API responde 403
    Cuando envío un PUT a "/budgets/{{categorias.Comida}}" con:
      """
      {"type":"amount","value":1}
      """
    Entonces el API responde 403
