# language: es
@plan-gastos
Característica: Plan de gastos
  Como gerente que controla los gastos
  Quiero poner un máximo por categoría
  Para ver en una gráfica si voy bien o estoy cerca del máximo

  Antecedentes:
    Dado que hoy es "2026-07-20"
    Y que tengo una cuenta nueva
    Y que registré un ingreso de 1000 el "2026-07-16" con la descripción "Salario"

  @smoke
  Escenario: Poner un límite por porcentaje del ingreso y otro por monto fijo
    Dado que registré los gastos:
      | monto | categoria  | fecha | descripcion |
      | 50    | Comida     | hoy   | Mercado     |
      | 90    | Transporte | hoy   | Gasolina    |
    Y que abro la pantalla "Análisis"
    Cuando abro la sección "Plan de gastos" del Análisis
    Entonces estoy en la pantalla "Plan de gastos"
    Y "Análisis" queda marcado en la barra de navegación
    Y veo el texto "Aún no tienes límites"
    Cuando pongo a "Comida" un límite de "20" por "% del ingreso"
    Entonces veo el aviso "Límite guardado"
    Y el plan muestra "Comida" como "Vas bien" con 50 de 200
    Cuando pongo a "Transporte" un límite de "100" por "Monto fijo"
    Entonces el plan muestra "Transporte" como "Cerca del máximo" con 90 de 100
    Y el plan suma 140 gastados de un máximo de 300

  Escenario: Pasarse del máximo se ve en el plan y en el Inicio
    Dado que registré un gasto de 130 en "Ocio" el "hoy" con la descripción "Concierto"
    Y que puse los límites:
      | categoria | tipo   | valor |
      | Ocio      | amount | 100   |
    Y que abro la pantalla "Plan de gastos"
    Entonces el plan muestra "Ocio" como "Te pasaste" con 130 de 100
    Cuando voy a "Inicio" desde la barra de navegación
    Entonces el Inicio avisa del plan "Ocio" como "Te pasaste"

  Escenario: Por mes el monto fijo cuenta dos quincenas
    Dado que registré un gasto de 100 en "Comida" el "2026-07-05" con la descripción "Primera quincena"
    Y que puse los límites:
      | categoria | tipo   | valor |
      | Comida    | amount | 100   |
    Y que abro la pantalla "Plan de gastos"
    Entonces el plan muestra "Comida" como "Vas bien" con 0 de 100
    Cuando filtro las fechas por "Mes"
    Entonces el plan muestra "Comida" como "Vas bien" con 100 de 200

  Escenario: Cambiar y quitar un límite
    Dado que puse los límites:
      | categoria | tipo    | valor |
      | Comida    | percent | 10    |
    Y que abro la pantalla "Plan de gastos"
    Cuando cambio el límite de "Comida" a "15"
    Entonces el plan muestra "Comida" como "Vas bien" con 0 de 150
    Cuando quito el límite de "Comida"
    Entonces veo el aviso "Límite quitado"
    Y veo el texto "Aún no tienes límites"

  Esquema del escenario: Límites inválidos (<valor>)
    Dado que abro la pantalla "Plan de gastos"
    Cuando pongo a "Comida" un límite de "<valor>" por "% del ingreso"
    Entonces la hoja del límite muestra el error "<mensaje>"

    Ejemplos:
      | valor | mensaje                                |
      | 0     | Escribe un límite mayor a 0            |
      | 120   | El porcentaje no puede ser mayor a 100 |
