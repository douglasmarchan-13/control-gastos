# language: es
@ajustes
Característica: Ajustes: moneda y categorías
  Como persona que lleva el control de sus gastos
  Quiero elegir mi moneda y mis propias categorías
  Para que la app se adapte a cómo gasto
  Regla (README "Ajustes"): moneda y categorías propias (icono, color y tipo esencial / no esencial).
  Una categoría con gastos no se puede eliminar.

  Antecedentes:
    Dado que hoy es "2026-07-20"
    Y que tengo una cuenta nueva

  Escenario: Ajustes muestra mi perfil y la moneda por defecto
    Dado que abro la pantalla "Ajustes"
    Entonces Ajustes muestra mi nombre y mi correo
    Y la moneda elegida es "USD"
    Y Ajustes lista 14 categorías

  @smoke
  Escenario: Cambiar la moneda cambia cómo se muestran los montos
    Dado que registré un ingreso de 1000 el "2026-07-16" con la descripción "Salario"
    Y que abro la pantalla "Ajustes"
    Cuando cambio la moneda a "EUR"
    Entonces veo el aviso "Moneda actualizada"
    Cuando voy a "Inicio" desde la barra de navegación
    Entonces el Inicio muestra ingresos por 1000 en "EUR"

  @smoke
  Escenario: Crear una categoría y usarla en un gasto
    Dado que abro la pantalla "Ajustes"
    Cuando toco "Nueva" en categorías
    Entonces se abre la hoja de categoría "Nueva categoría"
    Cuando creo la categoría "Mascotas" de tipo "No esencial" con el icono "🐶"
    Entonces veo el aviso "Categoría creada"
    Y Ajustes lista la categoría "Mascotas" como "No esencial"
    Cuando toco el botón + de la barra de navegación
    Entonces la hoja ofrece la categoría "Mascotas"

  Escenario: No se puede crear una categoría con un nombre que ya existe
    Dado que abro la pantalla "Ajustes"
    Cuando toco "Nueva" en categorías
    Y creo la categoría "comida" de tipo "Esencial"
    Entonces la hoja de categoría muestra el error "Ya tienes una categoría con ese nombre"

  Escenario: Una categoría con gastos no se puede eliminar
    Dado que registré un gasto de 25 en "Comida" el "hoy" con la descripción "Pan"
    Y que abro la pantalla "Ajustes"
    Cuando abro la categoría "Comida"
    Y elimino la categoría y confirmo
    Entonces la hoja de categoría muestra el error "No se puede eliminar: la categoría tiene 1 gasto(s) registrados"

  Escenario: Eliminar una categoría sin gastos
    Dado que creé la categoría "Temporal"
    Y que abro la pantalla "Ajustes"
    Cuando abro la categoría "Temporal"
    Y elimino la categoría y confirmo
    Entonces veo el aviso "Categoría eliminada"
    Y Ajustes ya no lista la categoría "Temporal"
