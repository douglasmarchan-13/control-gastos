# language: es
@analisis
Característica: Análisis de la quincena
  Como persona que lleva el control de sus gastos
  Quiero ver mis mayores gastos y recomendaciones
  Para saber dónde puedo mejorar
  Regla (README "Análisis de la quincena"): 5 mayores gastos, variación contra la quincena anterior,
  tasa de ahorro, gastos hormiga y "Dónde puedes mejorar" con el ahorro estimado.

  Antecedentes:
    Dado que hoy es "2026-07-20"
    Y que tengo una cuenta nueva

  @smoke
  Escenario: Una quincena sin gastos
    Dado que abro la pantalla "Análisis"
    Entonces el Análisis es de la "2da quincena de julio 2026"
    Y el Análisis muestra que gastaste 0 "sin datos previos"
    Y veo el texto "Sin gastos en esta quincena"
    Y veo la recomendación "empty" con el título "Empieza a registrar"

  @smoke
  Escenario: Los 5 mayores gastos y la variación contra la quincena anterior
    Dado que registré los gastos:
      | monto | categoria     | fecha      | descripcion       |
      | 100   | Comida        | 2026-07-05 | Quincena anterior |
      | 300   | Vivienda      | 2026-07-16 | Alquiler          |
      | 150   | Compras       | 2026-07-17 | Zapatos           |
      | 80    | Comida        | 2026-07-18 | Mercado           |
      | 45    | Ocio          | 2026-07-19 | Cine              |
      | 20    | Restaurantes  | hoy        | Almuerzo          |
      | 5     | Café y snacks | hoy        | Café              |
    Y que abro la pantalla "Análisis"
    Entonces el Análisis muestra que gastaste 600 "+500% vs anterior"
    Y los mayores gastos son, en orden:
      | Alquiler |
      | Zapatos  |
      | Mercado  |
      | Cine     |
      | Almuerzo |

  Escenario: Sin ingresos, el análisis pide registrarlos
    Dado que registré un gasto de 50 en "Comida" el "hoy" con la descripción "Pan"
    Y que abro la pantalla "Análisis"
    Entonces veo la recomendación "no-income" con el título "Registra tus ingresos"
    Y el ahorro del Análisis es "—"

  Escenario: Gastar más de lo que se gana muestra la alerta y el ahorro posible
    Dado que registré un ingreso de 100 el "2026-07-16" con la descripción "Salario"
    Y que registré un gasto de 150 en "Vivienda" el "2026-07-17" con la descripción "Alquiler"
    Y que abro la pantalla "Análisis"
    Entonces veo la recomendación "deficit" con el título "Gastaste más de lo que ganaste"
    Y la recomendación "deficit" muestra un ahorro posible de 50
    Y el ahorro del Análisis es "-50%"

  Escenario: Gastos hormiga
    Dado que registré un ingreso de 1000 el "2026-07-16" con la descripción "Salario"
    Y que registré los gastos:
      | monto | categoria     | fecha | descripcion |
      | 10    | Café y snacks | hoy   | Café 1      |
      | 10    | Café y snacks | hoy   | Café 2      |
      | 10    | Café y snacks | ayer  | Café 3      |
      | 200   | Vivienda      | ayer  | Alquiler    |
    Y que abro la pantalla "Análisis"
    Entonces el Análisis muestra 3 gastos hormiga de hasta 15 que suman 30
