# language: es
@administracion
Característica: Panel del super administrador
  Como super administrador
  Quiero crear empresas y sus usuarios
  Para que cada empresa lleve sus gastos por separado

  Antecedentes:
    Dado que entré a la app como super administrador

  @smoke
  Escenario: Crear una empresa con su gerente, que entra y ve su Inicio
    Cuando creo una empresa nueva con moneda "EUR"
    Entonces veo el aviso "Empresa creada"
    Cuando abro la empresa nueva
    Y creo el usuario "Gina Gerente" con el rol "Gerente"
    Entonces veo el aviso "Usuario creado"
    Y la empresa lista a "Gina Gerente" como "Gerente"
    Cuando cierro la sesión del panel
    Y entro con el usuario que creé
    Entonces veo el Inicio con el saludo "Hola, Gina 👋"

  Escenario: Suspender una empresa la marca en la lista
    Cuando creo una empresa nueva con moneda "USD"
    Y abro la empresa nueva
    Y suspendo la empresa y confirmo
    Entonces veo el aviso "Empresa suspendida"
    Y la empresa aparece como "Suspendida"

  Escenario: Un correo repetido muestra el error
    Dado que tengo una cuenta nueva
    Cuando creo una empresa nueva con moneda "USD"
    Y abro la empresa nueva
    Y creo un usuario con el correo de mi cuenta
    Entonces el formulario del panel muestra el error "Ya existe una cuenta con ese correo"

  Escenario: El super administrador no entra a las pantallas de movimientos
    Cuando abro la dirección "/movimientos"
    Entonces veo la lista de empresas
