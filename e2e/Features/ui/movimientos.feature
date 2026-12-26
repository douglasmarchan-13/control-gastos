# language: es
@movimientos
Característica: Movimientos de la quincena
  Como persona que lleva el control de sus gastos
  Quiero ver mis gastos e ingresos agrupados por día
  Para encontrar rápido en qué se fue el dinero
  Regla (README "Movimientos"): gastos e ingresos agrupados por día, filtro por categoría y toque
  para editar o eliminar. Solo se muestran los de la quincena elegida.

  Antecedentes:
    Dado que hoy es "2026-07-20"
    Y que tengo una cuenta nueva
    Y que registré los gastos:
      | monto | categoria  | fecha      | descripcion          |
      | 12    | Comida     | hoy        | Pan                  |
      | 30    | Transporte | hoy        | Taxi                 |
      | 8     | Comida     | ayer       | Café de la tarde     |
      | 99    | Ocio       | 2026-07-05 | Fuera de la quincena |
    Y que registré un ingreso de 1000 el "2026-07-16" con la descripción "Salario"

  @smoke
  Escenario: Los gastos de la quincena se agrupan por día, del más reciente al más antiguo
    Dado que abro la pantalla "Movimientos"
    Entonces Movimientos muestra "3 movimientos" por 50
    Y los días aparecen en este orden:
      | Hoy  |
      | Ayer |
    Y el día "Hoy" suma 42
    Y el movimiento "Fuera de la quincena" no aparece

  Escenario: Filtrar los gastos por categoría
    Dado que abro la pantalla "Movimientos"
    Cuando filtro por la categoría "Comida"
    Entonces Movimientos muestra "2 movimientos" por 20
    Y el movimiento "Taxi" no aparece
    Cuando filtro por la categoría "Todas"
    Entonces Movimientos muestra "3 movimientos" por 50

  Escenario: Pestaña de ingresos
    Dado que abro la pantalla "Movimientos"
    Cuando elijo la pestaña "Ingresos"
    Entonces Movimientos muestra "1 movimiento" por 1000
    Y en Movimientos aparece el día "jue 16 jul" con el ingreso "Salario"

  Escenario: Una quincena sin ingresos ofrece agregar uno
    Dado que abro la pantalla "Movimientos"
    Cuando toco "Quincena anterior"
    Y elijo la pestaña "Ingresos"
    Entonces veo el texto "Sin ingresos en esta quincena"
    Cuando toco el botón "Agregar ingreso"
    Entonces se abre la hoja "Nuevo ingreso"

  Escenario: En la quincena anterior están sus propios gastos
    Dado que abro la pantalla "Movimientos"
    Cuando toco "Quincena anterior"
    Entonces Movimientos muestra "1 movimiento" por 99
    Y en Movimientos aparece el día "dom 5 jul" con el gasto "Fuera de la quincena"
