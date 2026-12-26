# language: es
@api @gastos
Característica: Gastos
  Regla (backend/src/expenses y README): el monto es mayor a 0 y con máximo 2 decimales, la fecha va
  como YYYY-MM-DD y la categoría debe ser de la misma cuenta. La lista sale de la fecha más reciente
  a la más antigua y se puede filtrar por rango (from/to, inclusive) y por categoría.

  Antecedentes:
    Dado que uso el API con una cuenta nueva
    Y que conozco las categorías de mi cuenta

  @smoke
  Escenario: Registrar un gasto devuelve el gasto con su categoría
    Cuando envío un POST a "/expenses" con:
      """
      {"amount":12.75,"description":"  Supermercado  ","date":"2026-07-20","categoryId":"{{categorias.Comida}}","note":"Compra semanal"}
      """
    Entonces el API responde 201
    Y la respuesta contiene:
      | campo         | valor          |
      | amount        | 12.75          |
      | description   | Supermercado   |
      | date          | 2026-07-20     |
      | note          | Compra semanal |
      | category.name | Comida         |

  Escenario: Los gastos se filtran por rango de fechas, de la más reciente a la más antigua
    Dado que registré los gastos:
      | monto | categoria  | fecha      | descripcion        |
      | 10    | Comida     | 2026-06-30 | Antes del rango    |
      | 20    | Comida     | 2026-07-01 | Primer día         |
      | 30    | Transporte | 2026-07-15 | Último día         |
      | 40    | Transporte | 2026-07-16 | Después del rango  |
    Cuando consulto "/expenses?from=2026-07-01&to=2026-07-15"
    Entonces el API responde 200
    Y las descripciones de la lista son, en orden:
      | Último día |
      | Primer día |

  Escenario: Los gastos se filtran por categoría
    Dado que registré los gastos:
      | monto | categoria  | fecha      | descripcion |
      | 10    | Comida     | 2026-07-20 | Pan         |
      | 30    | Transporte | 2026-07-20 | Taxi        |
      | 5     | Comida     | 2026-07-21 | Leche       |
    Cuando consulto "/expenses?categoryId={{categorias.Comida}}"
    Entonces el API responde 200
    Y las descripciones de la lista son, en orden:
      | Leche |
      | Pan   |

  Escenario: Editar un gasto y cambiarlo de categoría
    Dado que registré un gasto de 30 en "Comida" el "2026-07-20" con la descripción "Cine"
    Cuando envío un PATCH a "/expenses/{{gasto.id}}" con:
      """
      {"amount":45.5,"categoryId":"{{categorias.Ocio}}"}
      """
    Entonces el API responde 200
    Y la respuesta contiene:
      | campo         | valor |
      | amount        | 45.5  |
      | description   | Cine  |
      | category.name | Ocio  |

  Escenario: Eliminar un gasto
    Dado que registré un gasto de 30 en "Comida" el "2026-07-20" con la descripción "Cine"
    Cuando envío un DELETE a "/expenses/{{gasto.id}}"
    Entonces el API responde 204
    Cuando consulto "/expenses/{{gasto.id}}"
    Entonces el API responde 404
    Y el error dice "Gasto no encontrado"

  Esquema del escenario: El gasto valida sus datos (<caso>)
    Cuando envío un POST a "/expenses" con:
      """
      <cuerpo>
      """
    Entonces el API responde 400
    Y el error dice "<mensaje>"

    Ejemplos:
      | caso                   | cuerpo                                                                                             | mensaje                                 |
      | monto cero             | {"amount":0,"description":"X","date":"2026-07-20","categoryId":"{{categorias.Comida}}"}            | El monto debe ser mayor a 0             |
      | monto negativo         | {"amount":-5,"description":"X","date":"2026-07-20","categoryId":"{{categorias.Comida}}"}           | El monto debe ser mayor a 0             |
      | tres decimales         | {"amount":1.999,"description":"X","date":"2026-07-20","categoryId":"{{categorias.Comida}}"}        | El monto debe tener máximo 2 decimales  |
      | monto como texto       | {"amount":"10","description":"X","date":"2026-07-20","categoryId":"{{categorias.Comida}}"}         | El monto debe tener máximo 2 decimales  |
      | fecha con otro formato | {"amount":10,"description":"X","date":"20/07/2026","categoryId":"{{categorias.Comida}}"}           | La fecha debe tener formato YYYY-MM-DD  |
      | fecha que no existe    | {"amount":10,"description":"X","date":"2026-02-30","categoryId":"{{categorias.Comida}}"}           | La fecha debe tener formato YYYY-MM-DD  |
      | categoría inválida     | {"amount":10,"description":"X","date":"2026-07-20","categoryId":"abc"}                             | Selecciona una categoría válida         |
      | sin descripción        | {"amount":10,"description":"","date":"2026-07-20","categoryId":"{{categorias.Comida}}"}            | description must be longer than or equal to 1 |
      | campo que no se permite | {"amount":10,"description":"X","date":"2026-07-20","categoryId":"{{categorias.Comida}}","userId":"x"} | property userId should not exist |

  Escenario: Una categoría que no existe responde 404
    Cuando envío un POST a "/expenses" con:
      """
      {"amount":10,"description":"X","date":"2026-07-20","categoryId":"00000000-0000-4000-8000-000000000000"}
      """
    Entonces el API responde 404
    Y el error dice "Categoría no encontrada"

  Escenario: Un id que no es UUID responde 400
    Cuando consulto "/expenses/123"
    Entonces el API responde 400
