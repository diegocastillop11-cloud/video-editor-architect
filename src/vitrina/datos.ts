// Vitrina navideña: montaje de fotos de producto dentro de un marco de Navidad (sin voz, la música se agrega en Instagram).
export type Punto = {x: number; y: number};

export type Escena = {
	id: string;
	tipo: 'foto' | 'fecha' | 'cta';
	dur_s: number;
	/** Ruta relativa a proyectos/<proyecto>/ */
	foto?: string;
	foto_ancho?: number;
	foto_alto?: number;
	titular?: string;
	subtitular?: string;
	titular_y?: number;
	etiqueta?: string;
	/** Punto del estampado (0–1 sobre la foto) donde arranca el primer plano. */
	enfoque?: Punto;
	zoom_ini?: number;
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
