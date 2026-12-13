# ESTADO

Estado: Reel navideño de nakymi.cl v4 (18.5 s, 1080×1920, sin audio) renderizado en `proyectos/2026-12-13-navidad-nakymi/salida/final-v4.mp4`; falta la revisión del creador y la música en Instagram.

## Qué se hizo

- Composición `Vitrina` (`src/vitrina/`): fotos de producto dentro de un marco navideño (bastón de caramelo, guirnalda con luces, nieve, ventana dorada). Props en `proyectos/<slug>/vitrina-vN.json`.
- v2 (cambios pedidos por el creador): poleras recortadas de la foto (sin pared blanca ni percha) sobre un halo cálido navideño; primeros planos de estampado en vez de fotos colgadas; sin nombrar cada diseño ("Diseños propios y personalizados" + "Amplio catálogo en nuestra web"); video acortado de 23.8 s a 17.6 s.
- `herramientas/py/recortar_prenda.py`: recorta la prenda por color de fondo + GrabCut (OpenCV, local, sin costo) y borra la percha de madera con `--quitar-percha`. Necesita `opencv-python-headless` (viene con mediapipe en el .venv; en esta sesión se usó un venv temporal).
- Render: `npx remotion render src/index.ts Vitrina proyectos/<slug>/salida/final-vN.mp4 --props=proyectos/<slug>/vitrina-vN.json`.
- Higgsfield (plan free) rechaza generar imágenes ("Requires basic plan or higher"). No se gastaron créditos. Hosts `upload.higgsfield.ai` y `d2ol7oe51mr4n9.cloudfront.net` quedaron permitidos en el entorno personal.

- v3 (cambios pedidos): la foto del creador puesta vuelve con su fondo original; poleras recortadas sobre fondo blanco (antes rojo); textos e información más grandes y visibles desde el primer fotograma (sin fundido ni pop en la escena 0; el cartel de último despacho se ve desde el inicio).
- v4: la web aparece con la URL completa `http://nakymi.shop` en el catálogo y en el cierre.

## Qué sigue

- Que el creador revise `final-v4.mp4` y pida cambios (v5 sin tocar las anteriores).
- Opcional: con plan Basic de Higgsfield, fondos navideños reales con IA y poleras sin el estiramiento de la percha.
- Clarice y Salí con tu mujer no recortan limpio (poleras cortadas por el borde de la foto): solo van como primer plano.

## Decisiones

- Sin voz: solo texto en pantalla; la música la agrega el creador en Instagram.
- Sin 360 (no hay material en video) y sin gorro navideño.
- Fuera del montaje: polera "Patricio / Transportes Cadiba" (cliente) y polerón "Staff Tributo".
