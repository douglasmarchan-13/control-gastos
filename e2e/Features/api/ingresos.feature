# language: es
@api @ingresos
Característica: Ingresos
  Regla (backend/src/incomes): mismo contrato que los gastos, sin categoría. El monto es mayor a 0 con
  máximo 2 decimales y la lista se filtra por rango de fechas.

  Antecedentes:
    Dado que uso el API con una cuenta nueva

  @smoke
  Escenario: Registrar un ingreso
    Cuando envío un POST a "/incomes" con:
      """
      {"amount":1200.5,"description":"  Salario quincena  ","date":"2026-07-15"}
      """
    Entonces el API responde 201
    Y la respuesta contiene:
      | campo       | valor            |
      | amount      | 1200.5           |
      | description | Salario quincena |
      | date        | 2026-07-15       |

  Escenario: Los ingresos se filtran por rango de fechas
    Dado que registré un ingreso de 1000 el "2026-07-15" con la descripción "Primera quincena"
    Y que registré un ingreso de 1000 el "2026-07-31" con la descripción "Segunda quincena"
    Cuando consulto "/incomes?from=2026-07-16&to=2026-07-31"
    Entonces el API responde 200
    Y las descripciones de la lista son, en orden:
      | Segunda quincena |

  Escenario: Editar y eliminar un ingreso
    Dado que registré un ingreso de 1000 el "2026-07-15" con la descripción "Salario"
    Cuando envío un PATCH a "/incomes/{{ingreso.id}}" con:
      """
      {"amount":1100}
      """
    Entonces el API responde 200
    Y la respuesta contiene:
      | campo  | valor |
      | amount | 1100  |
    Cuando envío un DELETE a "/incomes/{{ingreso.id}}"
    Entonces el API responde 204
    Cuando consulto "/incomes/{{ingreso.id}}"
    Entonces el API responde 404

  Esquema del escenario: El ingreso valida sus datos (<caso>)
    Cuando envío un POST a "/incomes" con:
      """
      <cuerpo>
      """
    Entonces el API responde 400
    Y el error dice "<mensaje>"

    Ejemplos:
      | caso                   | cuerpo                                                 | mensaje                                |
      | monto cero             | {"amount":0,"description":"X","date":"2026-07-15"}     | El monto debe ser mayor a 0            |
      | tres decimales         | {"amount":10.001,"description":"X","date":"2026-07-15"} | El monto debe tener máximo 2 decimales |
      | fecha con otro formato | {"amount":10,"description":"X","date":"2026-7-15"}     | La fecha debe tener formato YYYY-MM-DD |
      | con categoría          | {"amount":10,"description":"X","date":"2026-07-15","categoryId":"x"} | property categoryId should not exist |
