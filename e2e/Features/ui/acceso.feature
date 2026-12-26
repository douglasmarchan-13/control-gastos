# language: es
@acceso
Característica: Acceso a la app
  Como persona que lleva el control de sus gastos
  Quiero crear mi cuenta, entrar y salir
  Para que solo yo vea mis movimientos

  @smoke @solo-lectura
  Escenario: Sin sesión, la app manda al inicio de sesión
    Cuando abro la app sin sesión
    Entonces veo el formulario de inicio de sesión

  @smoke
  Escenario: Crear una cuenta deja la sesión abierta en el Inicio
    Dado que abro la pantalla de registro
    Cuando me registro con el nombre "Ana López" y un correo nuevo
    Entonces veo el Inicio con el saludo "Hola, Ana 👋"
    Y la quincena no tiene movimientos

  @smoke
  Escenario: Iniciar sesión con una cuenta existente
    Dado que tengo una cuenta nueva
    Y que abro la pantalla de inicio de sesión
    Cuando inicio sesión con mi correo y mi contraseña
    Entonces veo el Inicio con el saludo "Hola, Prueba 👋"
    Y queda guardada una sesión

  Escenario: Una contraseña incorrecta no deja entrar
    Dado que tengo una cuenta nueva
    Y que abro la pantalla de inicio de sesión
    Cuando inicio sesión con mi correo y otra contraseña
    Entonces veo el error "Correo o contraseña incorrectos"
    Y no queda ninguna sesión guardada

  Escenario: El registro rechaza un correo que ya tiene cuenta
    Dado que tengo una cuenta nueva
    Y que abro la pantalla de registro
    Cuando me registro con el nombre "Ana López" y el correo de mi cuenta
    Entonces veo el error "Ya existe una cuenta con ese correo"

  Escenario: Pasar del inicio de sesión al registro y volver
    Dado que abro la pantalla de inicio de sesión
    Cuando toco el enlace "Regístrate"
    Entonces veo el formulario de registro
    Cuando toco el enlace "Inicia sesión"
    Entonces veo el formulario de inicio de sesión

  Escenario: Cerrar sesión
    Dado que entré a la app con una cuenta nueva
    Cuando voy a "Ajustes" desde la barra de navegación
    Y cierro la sesión
    Entonces veo el formulario de inicio de sesión
    Y no queda ninguna sesión guardada

  Escenario: Una sesión vencida o inválida regresa al inicio de sesión
    Dado que mi sesión guardada tiene un token inválido
    Cuando abro la app
    Entonces veo el formulario de inicio de sesión
