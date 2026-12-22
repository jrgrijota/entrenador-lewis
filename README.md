# Entrenador de Lewis y geometría

Entrenador de **SimulaCiencia** para aprender a dibujar estructuras de Lewis y a deducir la forma de las moléculas (RPECV). Sin cuentas ni anuncios; instalable como aplicación y usable sin conexión.

- **Por pasos:** ¿cuántos electrones de valencia? (se retira tras 3 aciertos seguidos) · ¿cuál es el átomo central? (se retira igual; HCN y HOCl lo piden siempre) · dibuja la estructura de Lewis · ¿qué forma tiene? · ángulo · ¿es polar? · hibridación (sp, sp², sp³; apagada por defecto).
- **Dibujo por toques:** un toque en un enlace lo hace doble o triple (— = ≡); un toque en un hueco pone o quita un par. Corchetes y carga en los iones. En Practicar se ve la cuenta de cada átomo; el contador total de electrones, siempre.
- **Corrección por estructura:** vale cualquier forma resonante. Verde si está bien; ámbar si todos tienen sus electrones pero quedan cargas formales evitables (BF₃ con B=F, por ejemplo); rojo con diagnóstico y pista dibujada («este par, al enlace»). SO₄²⁻, H₂SO₄, SO₂, SO₃ y PO₄³⁻ valen con octeto y con octeto expandido, con una nota.
- **Por qué:** método paso a paso, la solución (todas las formas resonantes) y, en CH₄, NH₃, H₂O, BF₃, C₂H₄, C₂H₂, CO₂ y HCN, enlace al modo Híbridos de Orbitales de SimulaCiencia.
- **3D:** al contestar la forma, el dibujo plano se levanta en 3D: bolas y palos, pares libres como lóbulos, poliedro, «Quitar los pares», ángulo real y dipolos de enlace con su suma. Se gira con el ratón, el dedo o las flechas. Al lado, el Lewis en papel («En el papel parecen 90°. De verdad son 107°»).
- **Familias sin cursos:** sencillos, dobles y triples, iones, resonancia, octeto incompleto, octeto expandido y dos átomos centrales (58 moléculas e iones). NO y NO₂ no salen.
- **Progreso:** la estantería de formas se colorea cuando haces bien, dos veces, una molécula de cada forma. Un fallo baja un escalón y la molécula vuelve a salir.
- **Modos:** Practicar, Reto (10 con cronómetro y récord), Clase (proyector, 2-6 equipos, 60 s, Destapar → Lewis → 3D girando) y Hoja imprimible (modelos A y B, soluciones, código de 4 letras; todo o solo Lewis; siempre cabe en A4).
- **Ajustes del profe:** flecha en los enlaces dativos (NH₄⁺, H₃O⁺; apagada), pedir siempre electrones y central, enlace para la clase, tema y borrar el progreso.

## Enlace para clase

`?tipos=lewis,geo,ang,polar,hib` · `?fam=sen,dob,ion,res,inc,exp,dos` · `?dativo=1` · `?pasos=1` · `?modo=reto|clase|hoja` · Hoja: `&codigo=ABCD&n=16&sec=todo|lewis` · `?tema=claro|simulaciencia|contraste|oscuro`.

## Archivos

- `js/moleculas.js`: las 58 moléculas e iones (fórmula, nombre, familia, forma, ángulo, polaridad, hibridación) y las formas.
- `js/motor.js`: electronegatividades, cuentas, estructuras válidas (órdenes de enlace y pares por átomo, cargas formales mínimas) y corrector.
- `js/lewis.js`: dibujo de Lewis en SVG (enlaces, huecos, pares, cargas formales, corchetes, pista). `js/m3d.js`: molécula en 3D (RPECV con ángulos reales, lóbulos, dipolos, giro).
- `js/app.js`: la aplicación. `js/hoja.js`: hoja imprimible.
- `js/simulaciencia.js` y `css/simulaciencia.css`: iguales que en los otros entrenadores (temas, ayuda, enlace, sello, instalar). El sello y las estadísticas se cargan del almacén común (`simulaciencia.es/simulacion-comun/v1/`).
- `sw.js` y `app/`: aplicación instalable. Al cambiar archivos, actualizar `ARCHIVOS` y subir la versión de `CACHE`.

## Pruebas

- `node herramientas/probar-motor.js`: datos y corrector (792 comprobaciones).
- `node herramientas/alumnos.mjs`: 14 alumnos simulados en escritorio y móvil (sirviendo la carpeta en `http://localhost:8777/`).

Geometría por la teoría de repulsión de los pares de electrones de la capa de valencia (RPECV). Ángulos de tablas; electronegatividades de Pauling; fórmulas según la IUPAC.

Autor: Juan Ramón Grijota · [simulaciencia.es](https://simulaciencia.es) · Código MIT, contenido CC BY-SA 4.0 (ver `LICENSE-CONTENT.md`).
