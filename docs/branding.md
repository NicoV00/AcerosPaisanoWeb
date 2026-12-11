# Aceros Paisano: identidad visual

Fuente: presentación original del diseñador, `Presentacíon de Isologotipo.pdf`, proporcionada por el cliente. La fuente normativa de impresión es Pantone 1788 C / C0 M99 Y94 K0 y los porcentajes de negro indicados en esa presentación.

## Paleta para la web

Los valores RGB se extrajeron de los rellenos vectoriales del PDF. Son una interpretación digital del documento, no una equivalencia universal de Pantone a HEX.

| Uso | Token CSS | RGB / HEX |
| --- | --- | --- |
| Rojo principal | `--ap-red` | `#ED212A` |
| Negro corporativo | `--ap-black` | `#231F20` |
| Gris 80% | `--ap-gray-80` | `#58595B` |
| Gris 70% | `--ap-gray-70` | `#6D6E71` |
| Gris 10% | `--ap-gray-10` | `#E6E7E8` |
| Blanco de soporte | `--ap-white` | `#FFFFFF` |

La implementación está centralizada en [brand.css](../src/styles/brand.css), importado desde la hoja global. Usar estos tokens tanto en CSS como en los estilos `sx` de MUI. El estado hover del rojo es una mezcla del rojo y el negro corporativos; no introduce otro rojo independiente.

## Uso actual

- Rojo de marca en acciones principales, seleccion y la tarjeta del CTA.
- Home y Sobre nosotros conservan sus fondos negros puros (#000). No recolorearlos al actualizar la paleta.
- El footer conserva su exterior negro y su tarjeta #121212 con radio de 8px en movil y 12px en escritorio, tambien en Sobre nosotros.
- El video del footer no lleva sombra, filtro ni opacidad reducida. Su negro se integra con lighten.
- Las tarjetas del slider de Home usan #1b1b1b, independiente de las superficies negras. El hover conserva el rojo de marca.
- Los fondos claros del catalogo y fichas usan el gris claro corporativo. Los botones secundarios mantienen su jerarquia neutra.

## CTA de Sobre nosotros

Tarjeta roja sobre negro, con titulo compacto, frase secundaria y boton claro de ancho natural. La ilustracion vectorial representa una malla electrosoldada en perspectiva, con cruces de soldadura y nervaduras en las barras longitudinales. No usa ondas de puntos ni el isologo agrandado. En movil, la trama queda debajo del texto; en escritorio, a la derecha. Mantener las verticales de los paneles hasta la divisoria posterior al ultimo video; no prolongarlas por el espacio anterior al CTA. El video pequeno de Home no lleva sombra.

## Marca y tipografia

El PDF identifica Space Age como tipografia corporativa. Usar los activos originales para la marca, conservar sus proporciones y el area de proteccion. Inter sigue siendo la tipografia de lectura de la web; Geist Mono queda para etiquetas existentes. No aplicar Space Age a parrafos ni controles y no recrear el logotipo con otra fuente.

## Footer compacto

Etiqueta Empresa en navegacion, conservando la ruta /sobre-nosotros. Footer movil: sistema industrial, logo, frase y grilla 2x2 (Empresa / Productos; Contacto / Legal). Titulos pequenos, enlaces de 13px y copyright centrado en una linea. Mantener exterior negro, tarjeta #121212 y video sin filtros ni sombra. Desktop conserva cuatro columnas de enlaces junto a la marca.


## Ajuste final de contacto y legales

El correo debe quedar entero: Contacto ocupa todo el ancho en movil y no se permite partir el mail. Empresa y Productos siguen en dos columnas. Legal deja de ser una columna y pasa a la franja inferior: copyright a la izquierda, Privacidad y Terminos a la derecha. En movil el copyright ocupa dos renglones para que los legales queden en esa misma franja con tipografia legible.