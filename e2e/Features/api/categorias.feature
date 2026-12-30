# language: es
@api @categorias
Característica: Categorías
  Regla (backend/src/categories): cada empresa nace con 14 categorías (esenciales y no esenciales) y
  la lista sale ordenada por nombre. El nombre no se repite en una misma empresa aunque cambien las
  mayúsculas. Una categoría con gastos registrados no se puede eliminar.

  Antecedentes:
    Dado que uso el API con una cuenta nueva

  @smoke
  Escenario: Una cuenta nueva trae las 14 categorías por defecto, ordenadas por nombre
    Cuando consulto "/categories"
    Entonces el API responde 200
    Y la lista tiene 14 elementos
    Y la lista está ordenada por "name"
    Y la lista incluye las categorías:
      | nombre        | tipo          |
      | Comida        | essential     |
      | Vivienda      | essential     |
      | Deudas        | essential     |
      | Ahorro        | essential     |
      | Restaurantes  | discretionary |
      | Café y snacks | discretionary |
      | Otros         | discretionary |

  Escenario: Crear una categoría propia (el nombre se recorta)
    Cuando envío un POST a "/categories" con:
      """
      {"name":"  Mascotas  ","icon":"🐶","color":"#f59e0b","kind":"discretionary"}
      """
    Entonces el API responde 201
    Y la respuesta contiene:
      | campo | valor         |
      | name  | Mascotas      |
      | icon  | 🐶            |
      | color | #f59e0b       |
      | kind  | discretionary |

  Escenario: Sin tipo, la categoría nueva es esencial
    Cuando envío un POST a "/categories" con:
      """
      {"name":"Gimnasio"}
      """
    Entonces el API responde 201
    Y la respuesta contiene:
      | campo | valor     |
      | kind  | essential |

  Esquema del escenario: El nombre no se puede repetir aunque cambien las mayúsculas (<nombre>)
    Cuando envío un POST a "/categories" con:
      """
      {"name":"<nombre>"}
      """
    Entonces el API responde 409
    Y el error dice "Ya tienes una categoría con ese nombre"

    Ejemplos:
      | nombre |
      | Comida |
      | comida |
      | COMIDA |

  Escenario: Renombrar una categoría conserva su icono, color y tipo
    Dado que creé la categoría "Mascotas"
    Cuando envío un PATCH a "/categories/{{categoria.id}}" con:
      """
      {"name":"Mascotas y veterinario"}
      """
    Entonces el API responde 200
    Y la respuesta contiene:
      | campo | valor                  |
      | name  | Mascotas y veterinario |
      | icon  | 💸                     |
      | color | #6366f1                |
      | kind  | essential              |

  Escenario: Una categoría sin gastos se elimina
    Dado que creé la categoría "Temporal"
    Cuando envío un DELETE a "/categories/{{categoria.id}}"
    Entonces el API responde 204
    Y la categoría "Temporal" ya no está en mi lista

  Escenario: Una categoría con gastos no se puede eliminar
    Dado que registré los gastos:
      | monto | categoria | fecha      | descripcion |
      | 10    | Comida    | 2026-07-20 | Pan         |
      | 5     | Comida    | 2026-07-21 | Leche       |
    Cuando elimino por API la categoría "Comida"
    Entonces el API responde 409
    Y el error dice "No se puede eliminar: la categoría tiene 2 gasto(s) registrados"

  Esquema del escenario: La categoría valida sus datos (<caso>)
    Cuando envío un POST a "/categories" con:
      """
      <cuerpo>
      """
    Entonces el API responde 400
    Y el error dice "<mensaje>"

    Ejemplos:
      | caso           | cuerpo                           | mensaje                              |
      | color inválido | {"name":"Rojo","color":"rojo"}   | color must be a hexadecimal color    |
      | tipo que no va | {"name":"Rara","kind":"lujo"}    | kind must be one of the following    |
      | sin nombre     | {"name":""}                      | name must be longer than or equal to |
