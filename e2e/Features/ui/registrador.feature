# language: es
@registrador
Característica: Pantallas del registrador
  Como registrador de una empresa
  Quiero registrar gastos rápido
  Regla (README, "Empresas y roles"): solo registra gastos y ve los suyos; no ve ingresos, ni los gastos
  del gerente, ni el análisis.

  Antecedentes:
    Dado que hoy es "2026-07-20"
    Y que tengo una cuenta nueva
    Y que mi empresa tiene un registrador
    Y que registré un gasto de 50 en "Comida" el "hoy" con la descripción "Gasto del gerente"

  @smoke
  Escenario: Registra un gasto y solo ve los suyos
    Dado que entré a la app como el registrador
    Entonces estoy en la pantalla "Mis gastos"
    Y no veo el movimiento "Gasto del gerente"
    Y la barra de navegación solo tiene "Mis gastos" y "Ajustes"
    Cuando toco el botón + de la barra de navegación
    Entonces la hoja no ofrece registrar ingresos
    Cuando registro un gasto de "12,50" en "Transporte" con la descripción "Taxi"
    Entonces veo el aviso "Gasto registrado"
    Y veo el movimiento "Taxi"

  Esquema del escenario: No puede abrir las pantallas del gerente (<ruta>)
    Dado que entré a la app como el registrador
    Cuando abro la dirección "<ruta>"
    Entonces estoy en la pantalla "Mis gastos"

    Ejemplos:
      | ruta      |
      | /         |
      | /analisis |
      | /admin    |

  Escenario: Ajustes no ofrece la moneda ni las categorías
    Dado que entré a la app como el registrador
    Cuando voy a "Ajustes" desde la barra de navegación
    Entonces Ajustes solo muestra mi perfil de registrador

  Escenario: El gerente ve quién registró cada gasto
    Dado que el registrador registró un gasto de 20 en "Transporte" el "hoy" con la descripción "Taxi"
    Y que abro la pantalla "Movimientos"
    Entonces el movimiento "Taxi" dice "Rita Registradora"
