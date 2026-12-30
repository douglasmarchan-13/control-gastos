# language: es
@periodo
Característica: Filtro de fechas por quincena, mes o periodo
  Como persona que lleva el control de sus gastos
  Quiero elegir las fechas que veo
  Para comparar una quincena, un mes completo o cualquier rango
  Regla (README "Filtro de fechas"): el filtro es el mismo en Inicio, Movimientos y Análisis. Por quincena y por mes se retrocede
  y avanza con flechas, sin pasar del actual; por periodo se indica fecha desde y fecha hasta.

  Antecedentes:
    Dado que hoy es "2026-07-20"
    Y que tengo una cuenta nueva
    Y que registré los gastos:
      | monto | categoria | fecha      | descripcion       |
      | 10    | Comida    | hoy        | Pan               |
      | 50    | Comida    | 2026-07-05 | Primera quincena  |
      | 200   | Vivienda  | 2026-06-10 | Alquiler de junio |

  @smoke
  Escenario: Ver un mes completo, retroceder y volver al actual
    Dado que abro la pantalla "Movimientos"
    Cuando filtro las fechas por "Mes"
    Entonces el filtro de mes dice "Julio 2026" y "Mes actual"
    Y Movimientos muestra "2 movimientos" por 60
    Cuando toco el botón "Mes anterior"
    Entonces el filtro de mes dice "Junio 2026" y "Toca para volver a hoy"
    Y Movimientos muestra "1 movimiento" por 200
    Cuando toco el botón "Mes siguiente"
    Entonces el filtro de mes dice "Julio 2026" y "Mes actual"

  Escenario: No se avanza más allá de la quincena ni del mes actual
    Dado que abro la pantalla "Movimientos"
    Entonces el botón "Quincena siguiente" está deshabilitado
    Cuando toco "Quincena anterior"
    Entonces el botón "Quincena siguiente" está habilitado
    Cuando toco el botón "Quincena siguiente"
    Entonces el botón "Quincena siguiente" está deshabilitado
    Cuando filtro las fechas por "Mes"
    Entonces el botón "Mes siguiente" está deshabilitado

  @smoke
  Escenario: Un periodo desde - hasta filtra los movimientos
    Dado que abro la pantalla "Movimientos"
    Cuando filtro las fechas por "Periodo"
    Y elijo el periodo desde "2026-06-01" hasta "2026-07-05"
    Entonces Movimientos muestra "2 movimientos" por 250
    Y el movimiento "Pan" no aparece

  Escenario: Un periodo con las fechas al revés avisa y conserva el anterior
    Dado que abro la pantalla "Movimientos"
    Cuando filtro las fechas por "Periodo"
    Y elijo el periodo desde "2026-08-05" hasta "2026-07-01"
    Entonces el filtro de fechas avisa "La fecha desde no puede ser posterior a la fecha hasta."
    Y Movimientos muestra "1 movimiento" por 10

  Escenario: El mes elegido también filtra el Análisis y sus gráficas
    Dado que abro la pantalla "Movimientos"
    Cuando filtro las fechas por "Mes"
    Y voy a "Análisis" desde la barra de navegación
    Entonces el Análisis es de la "julio 2026"
    Y el Análisis muestra que gastaste 60 "-70% vs anterior"
    Y la gráfica "Gasto por día" tiene 31 barras
    Y veo el texto "Últimos 6 meses"
    Cuando voy a "Inicio" desde la barra de navegación
    Entonces el Inicio muestra ingresos por 0, gastos por 60 y disponible por -60

  Escenario: En un periodo largo la gráfica agrupa los gastos por mes
    Dado que abro la pantalla "Análisis"
    Cuando filtro las fechas por "Periodo"
    Y elijo el periodo desde "2026-01-01" hasta "2026-07-31"
    Entonces el Análisis es de la "1 ene – 31 jul 2026"
    Y el Análisis muestra que gastaste 260 "sin datos previos"
    Y la gráfica "Gasto por mes" tiene 7 barras
