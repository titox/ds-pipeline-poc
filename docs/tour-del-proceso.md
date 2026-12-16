# Tour del proceso

Guion para enseñar el recorrido de un componente. Cuatro paradas, unos 4 minutos. Estado a 25 de noviembre de 2026.

## 1. Figma: el origen

https://www.figma.com/design/huu1as0pMzvGdqqDpQ5JyE/?node-id=4185-3778

- Button con 30 variantes, todo construido con variables.
- La auditoría manual le da un 94% de preparación.
- En la página "Docs / Button" están las ilustraciones de "do and don't" y la anatomía, hechas con el componente real.

## 2. Storybook: el código, igual que Figma

https://titox.github.io/ds-pipeline-poc/storybook/?path=/story/sds-primitives-buttons--story-button-states

- Cada historia arranca con los valores de Figma y ofrece sus mismas propiedades.
- Button se midió contra las 30 variantes, en claro y oscuro: 0 diferencias.
- Pasó la revisión de seis criterios, que además detectó un fallo real y se corrigió.
- El 25 de noviembre comparamos los 16 componentes con Figma y corregimos 12 historias.

## 3. Supernova: la documentación

https://legal-chocolate-cat.supernova-docs.io/latest

- **Button:** tres pestañas (uso, diseño, código y accesibilidad).
- Enseña la barra de estado, los "do and don't" con imágenes de Figma y el ejemplo en vivo de Storybook.
- **Overview:** el tablero con el estado de los 16 componentes.
- Idea clave: nada se escribe dos veces. Las imágenes vienen de Figma, el ejemplo de Storybook y los estados de un único registro.

## 4. Próximos pasos

- Empaquetar el proceso en una skill: se le da el enlace de Figma y repite los mismos pasos.
- Probarla con Input Field y después pasar los otros 15 componentes.

## Frase resumen

Un componente viaja de Figma al código y a la documentación con comprobaciones en cada paso, y el siguiente repetirá el camino con un solo comando.

## Si preguntan qué falta

- Solo Button ha hecho el recorrido completo.
- El Code Connect de Button está escrito pero sin publicar.
- En la página de Button, los enlaces de lectura están sin verificar y el enlace de Teams es provisional.

## Antes de la reunión

Abre el enlace de la parada 3 y comprueba que la página de Button se ve bien.
