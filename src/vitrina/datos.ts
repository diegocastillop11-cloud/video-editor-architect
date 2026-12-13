// Vitrina navideña: montaje de fotos de producto dentro de un marco de Navidad (sin voz, la música se agrega en Instagram).
export type Punto = {x: number; y: number};

export type Miniatura = {
	archivo: string;
	ancho: number;
	alto: number;
	/** "recorte" = prenda completa sobre fondo cálido; "foto" = primer plano recortado a la tarjeta. */
	modo: 'recorte' | 'foto';
	enfoque?: Punto;
	zoom?: number;
};

/** Cartel que cruza varias escenas seguidas (por índice, ambos incluidos). */
export type Bloque = {texto: string; sub?: string; y: number; desde: number; hasta: number};

export type Escena = {
	id: string;
	tipo: 'foto' | 'prenda' | 'catalogo' | 'fecha' | 'cta';
	dur_s: number;
	/** Ruta relativa a proyectos/<proyecto>/ */
	foto?: string;
	foto_ancho?: number;
	foto_alto?: number;
	titular?: string;
	subtitular?: string;
	titular_y?: number;
	etiqueta?: string;
	/** Punto del estampado (0–1 sobre la foto o el recorte) que queda al centro del primer plano. */
	enfoque?: Punto;
	/** Zoom en el que se queda (1 = foto entera) y zoom con el que arranca (primer plano que se abre). */
	zoom?: number;
	zoom_ini?: number;
	/** tipo "prenda": recorte PNG con transparencia (herramientas/py/recortar_prenda.py). */
	recorte?: string;
	recorte_ancho?: number;
	recorte_alto?: number;
	anclaje?: 'centro' | 'abajo';
	margen_sup?: number;
	margen_inf?: number;
	/** tipo "catalogo": miniaturas de la cuadrícula. */
	miniaturas?: Miniatura[];
	pie?: string[];
	/** Recorrido horizontal de izquierda a derecha (para fotos con dos poleras). */
	pan?: {de: Punto; a: Punto};
	ocultar_pill?: boolean;
	textos?: string[];
};

export type DatosVitrina = {
	proyecto: string;
	fps: number;
	despacho: string;
	escenas: Escena[];
	bloques?: Bloque[];
};

export const OV = 6; // cuadros de fundido entre escenas
export const VENTANA = {x: 120, y: 290, w: 840, h: 1120};

export const cuadrosDe = (e: Escena, fps: number) => Math.max(1, Math.round(e.dur_s * fps));

export const inicios = (d: DatosVitrina): number[] => {
	const r: number[] = [];
	let acc = 0;
	for (const e of d.escenas) {
		r.push(acc);
		acc += cuadrosDe(e, d.fps);
	}
	return r;
};

export const duracionTotal = (d: DatosVitrina) => d.escenas.reduce((a, e) => a + cuadrosDe(e, d.fps), 0);

export const datosVacios: DatosVitrina = {
	proyecto: '2026-12-13-navidad-nakymi',
	fps: 30,
	despacho: '22 DIC',
	escenas: [{id: 'vacia', tipo: 'cta', dur_s: 1, textos: []}],
};
