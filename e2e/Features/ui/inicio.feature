# language: es
@inicio
Característica: Inicio de la quincena
  Como persona que lleva el control de sus gastos
  Quiero ver de un vistazo cuánto me queda en la quincena
  Para decidir cuánto puedo gastar por día
  Regla (README "Inicio"): disponible, % gastado del ingreso, días restantes, cuánto se puede gastar
  por día, alerta principal, mayores categorías y últimos movimientos.

  Antecedentes:
    Dado que hoy es "2026-07-20"
    Y que tengo una cuenta nueva

  @smoke
  Escenario: Una quincena sin movimientos
    Dado que abro la pantalla "Inicio"
    Entonces el Inicio muestra ingresos por 0, gastos por 0 y disponible por 0
    Y la quincena no tiene movimientos
    Y el selector de quincena dice "16 jul – 31 jul" y "Quincena actual"

  @smoke
  Escenario: Resumen con ingresos y gastos
    Dado que registré un ingreso de 1000 el "2026-07-16" con la descripción "Salario"
    Y que registré los gastos:
      | monto | categoria | fecha | descripcion  |
      | 300   | Vivienda  | ayer  | Alquiler     |
      | 100   | Comida    | hoy   | Supermercado |
    Y que abro la pantalla "Inicio"
    Entonces el Inicio muestra ingresos por 1000, gastos por 400 y disponible por 600
    Y el Inicio dice "Has gastado el 40% de tus ingresos"
    Y el Inicio dice que quedan 11 días y que puedo gastar 54.55 por día
    Y en mayores gastos la primera categoría es "Vivienda"
    Y en últimos movimientos aparece "Supermercado" con "Comida · Hoy"

  Escenario: Un disponible negativo se marca y la alerta principal lleva al Análisis
    Dado que registré un ingreso de 100 el "2026-07-16" con la descripción "Salario"
    Y que registré un gasto de 150 en "Vivienda" el "2026-07-17" con la descripción "Alquiler"
    Y que abro la pantalla "Inicio"
    Entonces el disponible del Inicio es -50 y se marca como negativo
    Cuando toco la alerta principal del Inicio
    Entonces estoy en la pantalla "Análisis"

  Escenario: Ver la quincena anterior y volver a la actual
    Dado que registré un gasto de 50 en "Comida" el "2026-07-05" con la descripción "Quincena pasada"
    Y que abro la pantalla "Inicio"
    Cuando toco "Quincena anterior"
    Entonces el selector de quincena dice "1 jul – 15 jul" y "Toca para volver a hoy"
    Y en últimos movimientos aparece "Quincena pasada" con "Comida · dom 5 jul"
    Cuando toco la etiqueta del selector de quincena
    Entonces el selector de quincena dice "16 jul – 31 jul" y "Quincena actual"
    Y la quincena no tiene movimientos

  Esquema del escenario: La barra de navegación lleva a cada pantalla (<pantalla>)
    Dado que abro la pantalla "Inicio"
    Cuando voy a "<pantalla>" desde la barra de navegación
    Entonces estoy en la pantalla "<pantalla>"
    Y "<pantalla>" queda marcado en la barra de navegación

    Ejemplos:
      | pantalla    |
      | Movimientos |
      | Análisis    |
      | Ajustes     |
      | Inicio      |
