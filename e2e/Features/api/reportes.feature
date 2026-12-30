# language: es
@api @reportes
Característica: Reporte y análisis de la quincena
  Regla (README "Cómo se definen las quincenas" y backend/src/reports): la 1ª quincena va del 1 al 15 y
  la 2ª del 16 al último día del mes. El reporte suma ingresos y gastos, separa esenciales y no
  esenciales (50/30/20), compara con la quincena anterior y, si la quincena está en curso, proyecta el
  cierre: los gastos grandes y puntuales (≥ 15 % del ingreso) se suman una sola vez y solo el gasto
  variable se proyecta a los días restantes.

  Antecedentes:
    Dado que uso el API con una cuenta nueva

  @smoke
  Escenario: Totales, balance, tasa de ahorro y división esenciales / no esenciales
    Dado que registré un ingreso de 1000 el "2026-07-16" con la descripción "Salario"
    Y que registré los gastos:
      | monto | categoria    | fecha      | descripcion      |
      | 200   | Vivienda     | 2026-07-17 | Alquiler parcial |
      | 100   | Comida       | 2026-07-18 | Supermercado     |
      | 100   | Restaurantes | 2026-07-19 | Cena             |
    Cuando consulto el reporte de la quincena del "2026-07-20" con hoy "2026-08-10"
    Entonces el API responde 200
    Y la respuesta contiene:
      | campo                | valor                      |
      | period.start         | 2026-07-16                 |
      | period.end           | 2026-07-31                 |
      | period.half          | 2                          |
      | period.label         | 2da quincena de julio 2026 |
      | period.isCurrent     | false                      |
      | totals.income        | 1000                       |
      | totals.expenses      | 400                        |
      | totals.balance       | 600                        |
      | totals.savingsRate   | 0.6                        |
      | totals.essential     | 300                        |
      | totals.discretionary | 100                        |
      | totals.count         | 3                          |
      | projection           | null                       |

  Esquema del escenario: Límites de cada quincena (<fecha>)
    Cuando consulto el reporte de la quincena del "<fecha>" con hoy "<fecha>"
    Entonces el API responde 200
    Y la respuesta contiene:
      | campo            | valor     |
      | period.start     | <inicio>  |
      | period.end       | <fin>     |
      | period.totalDays | <dias>    |
      | period.label     | <nombre>  |
      | previous.start   | <previo>  |

    Ejemplos:
      | fecha      | inicio     | fin        | dias | nombre                        | previo     |
      | 2026-07-01 | 2026-07-01 | 2026-07-15 | 15   | 1ra quincena de julio 2026    | 2026-06-16 |
      | 2026-07-15 | 2026-07-01 | 2026-07-15 | 15   | 1ra quincena de julio 2026    | 2026-06-16 |
      | 2026-07-16 | 2026-07-16 | 2026-07-31 | 16   | 2da quincena de julio 2026    | 2026-07-01 |
      | 2026-02-20 | 2026-02-16 | 2026-02-28 | 13   | 2da quincena de febrero 2026  | 2026-02-01 |
      | 2028-02-29 | 2028-02-16 | 2028-02-29 | 14   | 2da quincena de febrero 2028  | 2028-02-01 |
      | 2026-01-05 | 2026-01-01 | 2026-01-15 | 15   | 1ra quincena de enero 2026    | 2025-12-16 |

  Escenario: Los 5 mayores gastos, de mayor a menor
    Dado que registré los gastos:
      | monto | categoria     | fecha      | descripcion |
      | 5     | Café y snacks | 2026-07-16 | Café        |
      | 80    | Comida        | 2026-07-17 | Mercado     |
      | 20    | Restaurantes  | 2026-07-18 | Almuerzo    |
      | 300   | Vivienda      | 2026-07-19 | Alquiler    |
      | 45    | Ocio          | 2026-07-20 | Cine        |
      | 150   | Compras       | 2026-07-21 | Zapatos     |
    Cuando consulto el reporte de la quincena del "2026-07-20" con hoy "2026-08-10"
    Entonces el API responde 200
    Y los montos de "topExpenses" son, en orden:
      | 300 |
      | 150 |
      | 80  |
      | 45  |
      | 20  |
    Y la respuesta contiene:
      | campo                | valor    |
      | byCategory.0.name    | Vivienda |
      | byCategory.0.share   | 0.5      |
      | byCategory.5.name    | Café y snacks |

  Escenario: Variación contra la quincena anterior, en total y por categoría
    Dado que registré los gastos:
      | monto | categoria | fecha      | descripcion       |
      | 200   | Comida    | 2026-07-05 | Quincena anterior |
      | 300   | Comida    | 2026-07-20 | Quincena actual   |
    Cuando consulto el reporte de la quincena del "2026-07-20" con hoy "2026-08-10"
    Entonces el API responde 200
    Y la respuesta contiene:
      | campo                     | valor |
      | previous.expenses         | 200   |
      | expenseChange             | 0.5   |
      | byCategory.0.previousTotal | 200  |
      | byCategory.0.change       | 0.5   |

  Escenario: Sin quincena anterior la variación queda vacía
    Dado que registré un gasto de 50 en "Comida" el "2026-07-20" con la descripción "Pan"
    Cuando consulto el reporte de la quincena del "2026-07-20" con hoy "2026-08-10"
    Entonces la respuesta contiene:
      | campo         | valor |
      | expenseChange | null  |

  @smoke
  Escenario: Proyección al cierre: los gastos grandes y puntuales se suman una sola vez
    Dado que registré un ingreso de 1000 el "2026-07-16" con la descripción "Salario"
    Y que registré los gastos:
      | monto | categoria | fecha      | descripcion |
      | 500   | Vivienda  | 2026-07-16 | Alquiler    |
      | 20    | Comida    | 2026-07-16 | Día 1       |
      | 20    | Comida    | 2026-07-17 | Día 2       |
      | 20    | Comida    | 2026-07-18 | Día 3       |
      | 20    | Comida    | 2026-07-19 | Día 4       |
      | 20    | Comida    | 2026-07-20 | Día 5       |
    Cuando consulto el reporte de la quincena del "2026-07-20" con hoy "2026-07-20"
    Entonces el API responde 200
    Y la respuesta contiene:
      | campo                        | valor |
      | period.isCurrent             | true  |
      | period.elapsedDays           | 5     |
      | period.remainingDays         | 11    |
      | projection.dailyAverage      | 20    |
      | projection.projectedExpenses | 820   |
      | projection.projectedBalance  | 180   |
      | projection.dailyBudget       | 36.36 |

  Escenario: Sin movimientos, la única recomendación es empezar a registrar
    Cuando consulto el reporte de la quincena del "2026-07-20" con hoy "2026-07-20"
    Entonces el API responde 200
    Y el reporte trae solo la recomendación "empty"

  Escenario: Con gastos y sin ingresos se pide registrar los ingresos
    Dado que registré un gasto de 50 en "Comida" el "2026-07-20" con la descripción "Pan"
    Cuando consulto el reporte de la quincena del "2026-07-20" con hoy "2026-08-10"
    Entonces el reporte incluye la recomendación "no-income"
    Y la respuesta contiene:
      | campo              | valor |
      | totals.savingsRate | null  |

  Escenario: Gastar más de lo que se gana dispara la alerta de déficit
    Dado que registré un ingreso de 100 el "2026-07-16" con la descripción "Salario"
    Y que registré un gasto de 150 en "Vivienda" el "2026-07-17" con la descripción "Alquiler"
    Cuando consulto el reporte de la quincena del "2026-07-20" con hoy "2026-08-10"
    Entonces el reporte incluye la recomendación "deficit"
    Y la recomendación "deficit" tiene un ahorro posible de 50
    Y el reporte no incluye la recomendación "good-savings"

  Escenario: Gastos hormiga: los gastos de hasta el 1.5 % del ingreso
    Dado que registré un ingreso de 1000 el "2026-07-16" con la descripción "Salario"
    Y que registré los gastos:
      | monto | categoria     | fecha      | descripcion |
      | 10    | Café y snacks | 2026-07-16 | Café 1      |
      | 10    | Café y snacks | 2026-07-17 | Café 2      |
      | 15    | Café y snacks | 2026-07-18 | Café 3      |
      | 200   | Vivienda      | 2026-07-19 | Alquiler    |
    Cuando consulto el reporte de la quincena del "2026-07-20" con hoy "2026-08-10"
    Entonces la respuesta contiene:
      | campo                   | valor |
      | smallExpenses.threshold | 15    |
      | smallExpenses.count     | 3     |
      | smallExpenses.total     | 35    |

  Escenario: Historial de las últimas 6 quincenas, de la más antigua a la actual
    Dado que registré un ingreso de 1000 el "2026-07-16" con la descripción "Salario"
    Y que registré un gasto de 100 en "Comida" el "2026-06-10" con la descripción "Junio"
    Cuando consulto el historial de 6 quincenas hasta el "2026-07-20"
    Entonces el API responde 200
    Y la lista tiene 6 elementos
    Y la respuesta contiene:
      | campo      | valor                      |
      | 0.start    | 2026-05-01                 |
      | 2.label    | 1ra quincena de junio 2026 |
      | 2.expenses | 100                        |
      | 2.balance  | -100                       |
      | 5.start    | 2026-07-16                 |
      | 5.income   | 1000                       |
      | 5.balance  | 1000                       |

  Esquema del escenario: El historial acepta de 2 a 24 quincenas (<cantidad>)
    Cuando consulto el historial de <cantidad> quincenas hasta el "2026-07-20"
    Entonces el API responde <codigo>

    Ejemplos:
      | cantidad | codigo |
      | 1        | 400    |
      | 2        | 200    |
      | 24       | 200    |
      | 25       | 400    |

  @smoke
  Escenario: Reporte de un mes completo, comparado con el mes anterior
    Dado que registré los gastos:
      | monto | categoria | fecha      | descripcion |
      | 100   | Comida    | 2026-07-01 | Inicio      |
      | 50    | Comida    | 2026-07-31 | Fin         |
      | 300   | Comida    | 2026-06-15 | Junio       |
    Cuando consulto el reporte del mes del "2026-07-20" con hoy "2026-08-10"
    Entonces el API responde 200
    Y la respuesta contiene:
      | campo             | valor      |
      | period.type       | month      |
      | period.start      | 2026-07-01 |
      | period.end        | 2026-07-31 |
      | period.label      | julio 2026 |
      | totals.expenses   | 150        |
      | previous.start    | 2026-06-01 |
      | previous.expenses | 300        |
      | expenseChange     | -0.5       |

  Escenario: Reporte de un rango, comparado con los mismos días anteriores
    Dado que registré los gastos:
      | monto | categoria | fecha      | descripcion |
      | 40    | Comida    | 2026-07-10 | Desde       |
      | 60    | Comida    | 2026-07-19 | Hasta       |
      | 999   | Comida    | 2026-07-20 | Fuera       |
      | 50    | Comida    | 2026-06-30 | Anterior    |
    Cuando consulto el reporte desde el "2026-07-10" hasta el "2026-07-19" con hoy "2026-08-10"
    Entonces el API responde 200
    Y la respuesta contiene:
      | campo             | valor                |
      | period.label      | 10 jul – 19 jul 2026 |
      | period.totalDays  | 10                   |
      | totals.expenses   | 100                  |
      | previous.start    | 2026-06-30           |
      | previous.end      | 2026-07-09           |
      | previous.expenses | 50                   |

  Esquema del escenario: Un periodo inválido responde 400 (<caso>)
    Cuando consulto "/reports/period?<parametros>"
    Entonces el API responde 400

    Ejemplos:
      | caso               | parametros                                |
      | sin fecha hasta    | type=range&from=2026-07-01                |
      | fechas al revés    | type=range&from=2026-07-20&to=2026-07-01  |
      | más de 366 días    | type=range&from=2025-01-01&to=2026-07-01  |
      | tipo desconocido   | type=year                                 |

  Escenario: Historial por meses
    Dado que registré un gasto de 100 en "Comida" el "2026-06-10" con la descripción "Junio"
    Cuando consulto "/reports/history?type=month&date=2026-07-20&count=6"
    Entonces el API responde 200
    Y la lista tiene 6 elementos
    Y la respuesta contiene:
      | campo      | valor         |
      | 0.label    | febrero 2026  |
      | 4.start    | 2026-06-01    |
      | 4.expenses | 100           |
      | 5.end      | 2026-07-31    |

  Escenario: Una fecha inválida en el reporte responde 400
    Cuando consulto "/reports/fortnight?date=20-07-2026"
    Entonces el API responde 400
