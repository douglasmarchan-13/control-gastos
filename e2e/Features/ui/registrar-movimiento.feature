# language: es
@registrar-movimiento
Característica: Registrar, editar y eliminar movimientos
  Como persona que lleva el control de sus gastos
  Quiero registrar un gasto o un ingreso en segundos desde cualquier pantalla
  Para no olvidar ninguno
  Regla (README "Registro rápido"): el botón + siempre está visible; la descripción es opcional (un
  gasto sin descripción toma el nombre de su categoría) y la fecha se elige con Hoy / Ayer / otra.

  Antecedentes:
    Dado que hoy es "2026-07-20"
    Y que tengo una cuenta nueva

  @smoke
  Escenario: Registrar un gasto desde el botón +
    Dado que abro la pantalla "Inicio"
    Cuando toco el botón + de la barra de navegación
    Entonces se abre la hoja "Nuevo gasto"
    Cuando registro un gasto de "12,50" en "Comida" con la descripción "Supermercado"
    Entonces veo el aviso "Gasto registrado"
    Y la hoja se cierra
    Y en últimos movimientos aparece "Supermercado" con "Comida · Hoy"
    Y el Inicio muestra ingresos por 0, gastos por 12.5 y disponible por -12.5

  @smoke
  Escenario: Registrar un ingreso desde el Inicio
    Dado que abro la pantalla "Inicio"
    Cuando toco el botón "Ingreso" del Inicio
    Entonces se abre la hoja "Nuevo ingreso"
    Cuando registro un ingreso de "1500" con la descripción "Salario quincena"
    Entonces veo el aviso "Ingreso registrado"
    Y en últimos movimientos aparece "Salario quincena" con "Ingreso · Hoy"
    Y el Inicio muestra ingresos por 1500, gastos por 0 y disponible por 1500

  Escenario: Un gasto sin descripción toma el nombre de su categoría y puede ser de ayer
    Dado que abro la pantalla "Inicio"
    Cuando toco el botón "Gasto" del Inicio
    Y registro un gasto de "8" en "Transporte" sin descripción con la fecha "Ayer"
    Entonces veo el aviso "Gasto registrado"
    Y en últimos movimientos aparece "Transporte" con "Transporte · Ayer"

  Escenario: Un gasto con otra fecha de la quincena
    Dado que abro la pantalla "Movimientos"
    Cuando toco el botón + de la barra de navegación
    Y registro un gasto de "40" en "Salud" con la descripción "Farmacia" y la fecha "2026-07-16"
    Entonces veo el aviso "Gasto registrado"
    Y en Movimientos aparece el día "jue 16 jul" con el gasto "Farmacia"

  Esquema del escenario: El formulario no acepta un monto inválido (<monto>)
    Dado que abro la pantalla "Inicio"
    Cuando toco el botón + de la barra de navegación
    Y escribo el monto "<monto>", elijo "Comida" y guardo
    Entonces la hoja muestra el error "Escribe un monto válido (máximo 2 decimales)"
    Y la hoja sigue abierta

    Ejemplos:
      | monto  |
      | 0      |
      | 12,345 |
      | 1.2.3  |

  Escenario: Un gasto necesita categoría
    Dado que abro la pantalla "Inicio"
    Cuando toco el botón + de la barra de navegación
    Y escribo el monto "10" y guardo sin elegir categoría
    Entonces la hoja muestra el error "Elige una categoría"

  Escenario: Cambiar de gasto a ingreso en la hoja quita la categoría
    Dado que abro la pantalla "Inicio"
    Cuando toco el botón + de la barra de navegación
    Y elijo el tipo "Ingreso" en la hoja
    Entonces se abre la hoja "Nuevo ingreso"
    Y la hoja no pide categoría

  Escenario: Editar un gasto
    Dado que registré un gasto de 30 en "Ocio" el "hoy" con la descripción "Cine"
    Y que abro la pantalla "Movimientos"
    Cuando abro el movimiento "Cine"
    Entonces se abre la hoja "Editar gasto"
    Cuando cambio el monto a "45" y guardo
    Entonces veo el aviso "Cambios guardados"
    Y el movimiento "Cine" muestra el monto 45

  Escenario: Eliminar un gasto pide confirmación
    Dado que registré un gasto de 30 en "Ocio" el "hoy" con la descripción "Cine"
    Y que abro la pantalla "Movimientos"
    Cuando abro el movimiento "Cine"
    Y toco "Eliminar" una vez
    Entonces el botón pide confirmación con "¿Seguro?"
    Cuando confirmo la eliminación
    Entonces veo el aviso "Gasto eliminado"
    Y el movimiento "Cine" ya no aparece

  Escenario: Cerrar la hoja sin guardar no registra nada
    Dado que abro la pantalla "Inicio"
    Cuando toco el botón + de la barra de navegación
    Y escribo el monto "99" sin guardar y cierro la hoja
    Entonces la quincena no tiene movimientos
