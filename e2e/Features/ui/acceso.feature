# language: es
@acceso
Característica: Acceso a la app
  Como persona que lleva el control de sus gastos
  Quiero entrar y salir de mi cuenta
  Para que nadie más use mi sesión
  Regla (README "Empresas y roles"): no hay registro público; las cuentas las crea el super administrador.

  @smoke @solo-lectura
  Escenario: Sin sesión, la app manda al inicio de sesión
    Cuando abro la app sin sesión
    Entonces veo el formulario de inicio de sesión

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

  @solo-lectura
  Escenario: No hay registro público
    Cuando abro la dirección "/registro"
    Entonces veo el formulario de inicio de sesión
    Y veo el texto "¿No tienes cuenta? Pídesela al administrador."
