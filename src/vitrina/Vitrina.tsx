import React from 'react';
import {AbsoluteFill, Easing, Img, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {Acebo, Banquina, Bokeh, Destellos, Guirnalda, H, Marco, Nieve, W} from './Adornos';
import {type DatosVitrina, type Escena, type Miniatura, OV, VENTANA, cuadrosDe, inicios} from './datos';

const FUENTE = '"Inter", "DejaVu Sans", sans-serif';
const ORO = 'linear-gradient(135deg,#fff0b8 0%,#e9b84a 28%,#a8741b 52%,#f7d77a 76%,#b98322 100%)';

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const salida = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

/* ---------- Capa de foto (dentro de la ventana) ---------- */
const Tarjeta: React.FC<{e: Escena; dur: number}> = ({e, dur}) => {
	const f = useCurrentFrame();
	const {fps} = useVideoConfig();
	const entra = (d: number) => spring({frame: f - d, fps, config: {damping: 13, stiffness: 120, mass: 0.8}});
	const fondo = (
		<AbsoluteFill
			style={{
				background: 'radial-gradient(120% 90% at 50% 20%, #1a5a3a 0%, #0d3323 55%, #071c14 100%)',
			}}
		/>
	);
	if (e.tipo === 'fecha') {
		const pulso = 1 + 0.025 * Math.sin(f * 0.25);
		return (
			<AbsoluteFill>
				{fondo}
				<div style={{position: 'absolute', top: 50, width: '100%', textAlign: 'center', opacity: entra(0), fontFamily: FUENTE}}>
					<div style={{fontSize: 66, fontWeight: 900, letterSpacing: 5, color: '#ffe9b0'}}>ÚLTIMO DESPACHO</div>
				</div>
				<div
					style={{
						position: 'absolute',
						top: 100,
						width: '100%',
						textAlign: 'center',
						fontFamily: FUENTE,
						fontWeight: 900,
						fontSize: 520,
						lineHeight: 1,
						transform: `scale(${entra(4) * pulso})`,
						backgroundImage: ORO,
						WebkitBackgroundClip: 'text',
						color: 'transparent',
						filter: 'drop-shadow(0 10px 0 rgba(0,0,0,0.45))',
					}}
				>
					22
				</div>
				<div
					style={{
						position: 'absolute',
						top: 598,
						width: '100%',
						textAlign: 'center',
						fontFamily: FUENTE,
						fontWeight: 900,
						fontSize: 98,
						letterSpacing: 6,
						color: '#fff',
						opacity: entra(10),
					}}
				>
					DE DICIEMBRE
				</div>
				<div style={{position: 'absolute', inset: 0, opacity: 1 - clamp((f - dur) / 4, 0, 1)}} />
			</AbsoluteFill>
		);
	}
	// cta
	const filas = e.textos ?? [];
	return (
		<AbsoluteFill>
			{fondo}
			<div style={{position: 'absolute', top: 40, width: '100%', textAlign: 'center', fontFamily: FUENTE, opacity: entra(0)}}>
				<div
					style={{
						fontWeight: 900,
						fontSize: 86,
						letterSpacing: 3,
						backgroundImage: ORO,
						WebkitBackgroundClip: 'text',
						color: 'transparent',
						filter: 'drop-shadow(0 5px 0 rgba(0,0,0,0.45))',
					}}
				>
					COTIZA AHORA
				</div>
			</div>
			{filas.map((t, i) => {
				const [rotulo, valor] = t.split('|');
				const y = 180 + i * 225;
				const p = entra(8 + i * 7);
				return (
					<div
						key={i}
						style={{
							position: 'absolute',
							top: y,
							left: 50,
							right: 50,
							textAlign: 'center',
							fontFamily: FUENTE,
							opacity: p,
							transform: `translateY(${(1 - p) * 40}px)`,
						}}
					>
						<div style={{fontSize: 46, fontWeight: 900, letterSpacing: 5, color: '#ffd9a0'}}>{rotulo}</div>
						<div style={{fontSize: Math.min(104, Math.floor(700 / (Math.max(1, (valor ?? '').length) * 0.62))), whiteSpace: 'nowrap', fontWeight: 900, color: '#fff', lineHeight: 1.05, textShadow: '0 5px 0 rgba(0,0,0,.4)'}}>{valor}</div>
						<div style={{height: 4, margin: '10px auto 0', width: 520, background: ORO, opacity: 0.85, borderRadius: 3}} />
					</div>
				);
			})}
		</AbsoluteFill>
	);
};

/* ---------- Fondo cálido para prendas (halo dorado + rojo, con luces) ---------- */
const FondoCalido: React.FC = () => (
	<AbsoluteFill>
		<AbsoluteFill style={{background: 'radial-gradient(90% 75% at 50% 40%, #ffffff 0%, #f6f8fa 55%, #e3e8ed 100%)'}} />
		<AbsoluteFill style={{background: 'radial-gradient(130% 100% at 50% 45%, rgba(0,0,0,0) 70%, rgba(40,60,80,0.14) 100%)'}} />
	</AbsoluteFill>
);

const CapaPrenda: React.FC<{e: Escena; proyecto: string; dur: number; primera?: boolean}> = ({e, proyecto, dur, primera}) => {
	const f = useCurrentFrame();
	const {w, h} = VENTANA;
	const alpha = primera ? 1 : interpolate(f, [0, OV], [0, 1], salida);
	const aw = e.recorte_ancho ?? 1000;
	const ah = e.recorte_alto ?? 1400;
	const mS = e.margen_sup ?? 40;
	const mI = e.margen_inf ?? 30;
	const fit = Math.min((w * 0.94) / aw, (h - mS - mI) / ah);
	const iw = aw * fit;
	const ih = ah * fit;
	const left = (w - iw) / 2;
	const top = e.anclaje === 'abajo' ? h - mI - ih : mS + (h - mS - mI - ih) / 2;
	const foco = e.enfoque ?? {x: 0.5, y: 0.45};
	const fx = left + foco.x * iw;
	const fy = top + foco.y * ih;
	const REV = Math.min(22, Math.round(dur * 0.55));
	const te = Easing.out(Easing.cubic)(clamp(f / REV, 0, 1));
	const zFin = e.zoom ?? 1;
	const z0 = e.zoom_ini ?? zFin;
	const deriva = interpolate(f, [REV, dur + OV], [0, 0.05], salida);
	const z = lerp(z0, zFin, te) + deriva;
	const dx = (w / 2 - fx) * (1 - te);
	const dy = (h / 2 - fy) * (1 - te);
	const flota = Math.sin(f * 0.09) * 7;
	const giro = Math.sin(f * 0.06) * 1.1;
	const flash = primera ? 0 : interpolate(f, [0, 7], [0.3, 0], salida);
	return (
		<AbsoluteFill style={{opacity: alpha}}>
			<FondoCalido />
			<div
				style={{
					position: 'absolute',
					left: 0,
					top: 0,
					width: w,
					height: h,
					transformOrigin: `${fx}px ${fy}px`,
					transform: `translate(${dx}px, ${dy + flota}px) rotate(${giro}deg) scale(${z})`,
				}}
			>
				<Img
					src={staticFile(`p/${proyecto}/${e.recorte}`)}
					style={{
						position: 'absolute',
						left,
						top,
						width: iw,
						height: ih,
						filter: 'drop-shadow(0 26px 26px rgba(20,30,40,0.38))',
					}}
				/>
			</div>
			<AbsoluteFill style={{background: '#fff', opacity: flash}} />
		</AbsoluteFill>
	);
};

const Miniaturas: React.FC<{items: Miniatura[]; proyecto: string}> = ({items, proyecto}) => {
	const f = useCurrentFrame();
	const {fps} = useVideoConfig();
	const TW = 252;
	const TH = 300;
	const GAP = 22;
	const x0 = (VENTANA.w - (3 * TW + 2 * GAP)) / 2;
	return (
		<>
			{items.map((m, i) => {
				const col = i % 3;
				const fila = Math.floor(i / 3);
				const p = spring({frame: f - 6 - i * 4, fps, config: {damping: 12, stiffness: 150, mass: 0.7}});
				const base = Math.max(TW / m.ancho, TH / m.alto);
				const fit = Math.min((TW * 0.96) / m.ancho, (TH * 0.96) / m.alto);
				const foco = m.enfoque ?? {x: 0.5, y: 0.5};
				const zoom = m.zoom ?? 1;
				return (
					<div
						key={i}
						style={{
							position: 'absolute',
							left: x0 + col * (TW + GAP),
							top: 222 + fila * (TH + GAP),
							width: TW,
							height: TH,
							borderRadius: 16,
							overflow: 'hidden',
							boxShadow: '0 0 0 4px #f4cf74, 0 12px 22px rgba(0,0,0,0.5)',
							transform: `scale(${0.4 + 0.6 * p})`,
							opacity: clamp(p * 1.5, 0, 1),
						}}
					>
						{m.modo === 'recorte' ? (
							<>
								<AbsoluteFill style={{background: 'radial-gradient(90% 75% at 50% 40%, #ffffff 0%, #f6f8fa 55%, #e3e8ed 100%)'}} />
								<Img
									src={staticFile(`p/${proyecto}/${m.archivo}`)}
									style={{
										position: 'absolute',
										left: (TW - m.ancho * fit) / 2,
										top: (TH - m.alto * fit) / 2,
										width: m.ancho * fit,
										height: m.alto * fit,
										filter: 'drop-shadow(0 8px 8px rgba(20,30,40,0.4))',
									}}
								/>
							</>
						) : (
							<Img
								src={staticFile(`p/${proyecto}/${m.archivo}`)}
								style={{
									position: 'absolute',
									left: 0,
									top: 0,
									width: m.ancho * base * zoom,
									height: m.alto * base * zoom,
									transform: `translate(${clamp(TW / 2 - foco.x * m.ancho * base * zoom, TW - m.ancho * base * zoom, 0)}px, ${clamp(TH / 2 - foco.y * m.alto * base * zoom, TH - m.alto * base * zoom, 0)}px)`,
								}}
							/>
						)}
					</div>
				);
			})}
		</>
	);
};

const Catalogo: React.FC<{e: Escena; proyecto: string}> = ({e, proyecto}) => {
	const f = useCurrentFrame();
	const {fps} = useVideoConfig();
	const alpha = interpolate(f, [0, OV], [0, 1], salida);
	const pie = e.pie ?? [];
	return (
		<AbsoluteFill style={{opacity: alpha}}>
			<AbsoluteFill style={{background: 'radial-gradient(120% 90% at 50% 20%, #1a5a3a 0%, #0d3323 55%, #071c14 100%)'}} />
			<Miniaturas items={e.miniaturas ?? []} proyecto={proyecto} />
			{pie.map((t, i) => {
				const p = spring({frame: f - 26 - i * 6, fps, config: {damping: 13, stiffness: 130, mass: 0.8}});
				const grande = i === pie.length - 1;
				return (
					<div
						key={i}
						style={{
							position: 'absolute',
							left: 0,
							width: '100%',
							top: grande ? 978 : 862 + i * 56,
							textAlign: 'center',
							fontFamily: FUENTE,
							fontWeight: 900,
							opacity: p,
							transform: `translateY(${(1 - p) * 30}px)`,
							...(grande
								? {fontSize: Math.min(108, Math.floor(790 / (Math.max(1, t.length) * 0.62))), whiteSpace: 'nowrap', backgroundImage: ORO, WebkitBackgroundClip: 'text', color: 'transparent', filter: 'drop-shadow(0 5px 0 rgba(0,0,0,.45))'}
								: {fontSize: 50, letterSpacing: 1, color: '#ffe9b0', textTransform: 'uppercase', textShadow: '0 4px 0 rgba(0,0,0,0.4)'}),
						}}
					>
						{t}
					</div>
				);
			})}
		</AbsoluteFill>
	);
};

const CapaFoto: React.FC<{e: Escena; proyecto: string; dur: number; primera?: boolean}> = ({e, proyecto, dur, primera}) => {
	const f = useCurrentFrame();
	const {w, h} = VENTANA;
	const alpha = primera ? 1 : interpolate(f, [0, OV], [0, 1], salida);
	if (e.tipo === 'prenda') return <CapaPrenda e={e} proyecto={proyecto} dur={dur} primera={primera} />;
	if (e.tipo === 'catalogo') return <Catalogo e={e} proyecto={proyecto} />;
	if (e.tipo !== 'foto') return <AbsoluteFill style={{opacity: alpha}}><Tarjeta e={e} dur={dur} /></AbsoluteFill>;

	const aw = e.foto_ancho ?? 1500;
	const ah = e.foto_alto ?? 2000;
	const base = Math.max(w / aw, h / ah);
	const REV = Math.min(22, Math.round(dur * 0.55));
	const te = Easing.out(Easing.cubic)(clamp(f / REV, 0, 1));
	const zFin = e.zoom ?? 1;
	const z0 = e.zoom_ini ?? zFin;
	const deriva = interpolate(f, [REV, dur + OV], [0, 0.06], salida);
	let z = lerp(z0, zFin, te) + (e.pan ? 0 : deriva);
	let fx = 0.5;
	let fy = 0.5;
	if (e.pan) {
		const p = Easing.inOut(Easing.cubic)(clamp((f / (dur + OV) - 0.28) / 0.44, 0, 1));
		fx = lerp(e.pan.de.x, e.pan.a.x, p);
		fy = lerp(e.pan.de.y, e.pan.a.y, p);
		z = 1 + 0.03 * Math.sin(p * Math.PI);
	} else {
		const e0 = e.enfoque ?? {x: 0.5, y: 0.5};
		fx = e0.x;
		fy = e0.y;
	}
	const iw = aw * base * z;
	const ih = ah * base * z;
	const left = clamp(w / 2 - fx * iw, w - iw, 0);
	const top = clamp(h / 2 - fy * ih, h - ih, 0);
	const flash = interpolate(f, [0, 7], [0.28, 0], salida);

	return (
		<AbsoluteFill style={{opacity: alpha, background: '#0a0a0a'}}>
			<Img src={staticFile(`p/${proyecto}/${e.foto}`)} style={{position: 'absolute', left, top, width: iw, height: ih}} />
			{/* calidez navideña suave: luz ámbar arriba, rojo abajo, viñeta */}
			<AbsoluteFill
				style={{
					background: 'linear-gradient(180deg, rgba(255,176,70,0.20) 0%, rgba(255,176,70,0) 38%, rgba(190,24,30,0.16) 100%)',
					mixBlendMode: 'soft-light',
				}}
			/>
			<AbsoluteFill style={{background: 'radial-gradient(120% 100% at 50% 45%, rgba(0,0,0,0) 62%, rgba(0,0,0,0.38) 100%)'}} />
			<AbsoluteFill style={{background: '#fff', opacity: flash}} />
		</AbsoluteFill>
	);
};

/* ---------- Capa de texto ---------- */
const Banner: React.FC<{texto: string; sub?: string; y: number; p: number}> = ({texto, sub, y, p}) => {
	const largo = texto.length;
	const tam = largo > 30 ? 74 : largo > 22 ? 84 : 94;
	return (
		<div
			style={{
				position: 'absolute',
				left: 52,
				width: W - 104,
				top: y,
				transform: `scale(${0.6 + 0.4 * p}) rotate(${(1 - p) * -3}deg)`,
				opacity: clamp(p * 1.6, 0, 1),
				transformOrigin: '50% 50%',
				fontFamily: FUENTE,
			}}
		>
			<div
				style={{
					padding: '20px 26px 22px',
					borderRadius: 26,
					textAlign: 'center',
					background: 'linear-gradient(180deg,#e0343a 0%,#a8141b 100%)',
					boxShadow: '0 0 0 6px #f4cf74, 0 0 0 10px #7a5410, 0 18px 30px rgba(0,0,0,0.55)',
					color: '#fff',
				}}
			>
				<div style={{fontWeight: 900, fontSize: tam, lineHeight: 1.04, textTransform: 'uppercase', textShadow: '0 4px 0 rgba(0,0,0,0.35)', letterSpacing: 1}}>
					{texto}
				</div>
				{sub ? (
					<div style={{marginTop: 8, fontWeight: 900, fontSize: 56, letterSpacing: 2, color: '#ffe9a8', textTransform: 'uppercase'}}>{sub}</div>
				) : null}
			</div>
		</div>
	);
};

const Cinta: React.FC<{texto: string; y: number; p: number}> = ({texto, y, p}) => {
	const tam = clamp(700 / (texto.length * 0.66), 34, 58);
	return (
		<div
			style={{
				position: 'absolute',
				left: 90,
				width: W - 180,
				top: y + (1 - p) * 70,
				height: 108,
				opacity: clamp(p * 2, 0, 1),
				fontFamily: FUENTE,
			}}
		>
			<svg width={W - 180} height={118} viewBox="0 0 900 118" style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
				<defs>
					<linearGradient id="cintaRoja" x1="0" y1="0" x2="0" y2="1">
						<stop offset="0%" stopColor="#e0343a" />
						<stop offset="100%" stopColor="#a8141b" />
					</linearGradient>
				</defs>
				<polygon points="0,20 120,20 120,112 0,112 34,66" fill="#7e0d14" />
				<polygon points="900,20 780,20 780,112 900,112 866,66" fill="#7e0d14" />
				<polygon points="86,92 120,112 120,92" fill="#4a070b" />
				<polygon points="814,92 780,112 780,92" fill="#4a070b" />
				<rect x="70" y="4" width="760" height="92" rx="8" fill="url(#cintaRoja)" stroke="#f4cf74" strokeWidth="4" />
				<rect x="78" y="12" width="744" height="76" rx="5" fill="none" stroke="#f4cf74" strokeWidth="1.5" strokeDasharray="6 6" opacity="0.8" />
			</svg>
			<div
				style={{
					position: 'absolute',
					left: 70,
					width: 760,
					top: 4,
					height: 92,
					display: 'flex',
					alignItems: 'center',
					justifyContent: 'center',
					color: '#fff',
					fontWeight: 900,
					fontSize: tam,
					textTransform: 'uppercase',
					letterSpacing: 1.5,
					textShadow: '0 3px 0 rgba(0,0,0,0.35)',
					whiteSpace: 'nowrap',
				}}
			>
				{texto}
			</div>
		</div>
	);
};

const CapaTexto: React.FC<{e: Escena; dur: number; primera?: boolean}> = ({e, dur, primera}) => {
	const f = useCurrentFrame();
	const {fps} = useVideoConfig();
	const cfg = {damping: 11, stiffness: 150, mass: 0.7};
	const pT = primera ? 1 : spring({frame: f - 3, fps, config: cfg});
	const pE = spring({frame: f - 12, fps, config: {damping: 14, stiffness: 130, mass: 0.8}});
	const fuera = interpolate(f, [dur - 4, dur], [1, 0], salida);
	return (
		<AbsoluteFill style={{opacity: fuera}}>
			{e.titular ? <Banner texto={e.titular} sub={e.subtitular} y={e.titular_y ?? 266} p={pT} /> : null}
			{e.etiqueta ? <Cinta texto={e.etiqueta} y={1352} p={pE} /> : null}
		</AbsoluteFill>
	);
};

const BloqueTexto: React.FC<{b: {texto: string; sub?: string; y: number}; dur: number}> = ({b, dur}) => {
	const f = useCurrentFrame();
	const {fps} = useVideoConfig();
	const p = spring({frame: f - 3, fps, config: {damping: 11, stiffness: 150, mass: 0.7}});
	const fuera = interpolate(f, [dur - 4, dur], [1, 0], salida);
	return (
		<AbsoluteFill style={{opacity: fuera}}>
			<Banner texto={b.texto} sub={b.sub} y={b.y} p={p} />
		</AbsoluteFill>
	);
};

/* ---------- Marco de la ventana ---------- */
const MarcoVentana: React.FC = () => {
	const f = useCurrentFrame();
	const {x, y, w, h} = VENTANA;
	const brillo = 0.5 + 0.5 * Math.sin(f * 0.08);
	return (
		<>
			<svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0}}>
				<defs>
					<linearGradient id="oroMarco" x1="0" y1="0" x2="1" y2="1">
						<stop offset="0%" stopColor="#fff0b8" />
						<stop offset="30%" stopColor="#e9b84a" />
						<stop offset="55%" stopColor="#a8741b" />
						<stop offset="80%" stopColor="#f7d77a" />
						<stop offset="100%" stopColor="#b98322" />
					</linearGradient>
					<filter id="sombraMarco" x="-20%" y="-20%" width="140%" height="140%">
						<feDropShadow dx="0" dy="14" stdDeviation="16" floodColor="#000" floodOpacity="0.6" />
					</filter>
				</defs>
				<rect x={x - 9} y={y - 9} width={w + 18} height={h + 18} rx="26" fill="none" stroke="url(#oroMarco)" strokeWidth="18" filter="url(#sombraMarco)" />
				<rect x={x - 1} y={y - 1} width={w + 2} height={h + 2} rx="18" fill="none" stroke="#3d2a07" strokeWidth="3" opacity="0.8" />
				<rect x={x - 9} y={y - 9} width={w + 18} height={h + 18} rx="26" fill="none" stroke="#fff6cf" strokeWidth="3" opacity={0.25 + 0.3 * brillo} strokeDasharray="2 22" strokeLinecap="round" />
				<path
					d={`M${x - 14},${y - 6} Q${x - 14},${y - 30} ${x + 30},${y - 28} L${x + w - 30},${y - 28} Q${x + w + 14},${y - 30} ${x + w + 14},${y - 6} ${Array.from({length: 14}, (_, i) => `Q${x + w + 14 - (i + 0.5) * ((w + 28) / 14)},${y + (i % 2 ? 22 : 8)} ${x + w + 14 - (i + 1) * ((w + 28) / 14)},${y - 6}`).join(' ')}Z`}
					fill="#fff"
					stroke="#bcd3e8"
					strokeWidth="3"
					strokeLinejoin="round"
				/>
				<Acebo x={x - 6} y={y + h + 2} escala={0.9} giro={-150} />
				<Acebo x={x + w + 6} y={y + h + 2} escala={0.9} giro={-30} />
			</svg>
			<Destellos
				puntos={[
					[x - 26, y + 130],
					[x + w + 30, y + 380],
					[x - 20, y + h - 330],
					[x + w + 24, y + h - 120],
					[x + 90, y - 26],
					[x + w - 120, y + h + 30],
				]}
			/>
		</>
	);
};

/* ---------- Cartel de urgencia persistente ---------- */
const Pill: React.FC<{texto: string; opacidad: number}> = ({texto, opacidad}) => {
	const f = useCurrentFrame();
	const pulso = 0.6 + 0.4 * Math.sin(f * 0.2);
	return (
		<div
			style={{
				position: 'absolute',
				left: 0,
				width: W,
				top: 1462,
				display: 'flex',
				justifyContent: 'center',
				opacity: opacidad,
				fontFamily: FUENTE,
			}}
		>
			<div
				style={{
					display: 'flex',
					alignItems: 'center',
					gap: 16,
					padding: '16px 38px',
					borderRadius: 60,
					background: 'linear-gradient(180deg,#8f111a,#5c0a10)',
					boxShadow: '0 0 0 4px #f4cf74, 0 10px 22px rgba(0,0,0,0.5)',
					color: '#fff',
					fontWeight: 900,
					fontSize: 52,
					letterSpacing: 1,
				}}
			>
				<span style={{width: 26, height: 26, borderRadius: 26, background: '#ffd24a', opacity: pulso, boxShadow: `0 0 ${12 + 14 * pulso}px #ffd24a`}} />
				ÚLTIMO DESPACHO: {texto}
			</div>
		</div>
	);
};

/* ---------- Composición ---------- */
export const Vitrina: React.FC<DatosVitrina> = (d) => {
	const f = useCurrentFrame();
	const ini = inicios(d);
	const ocultos = d.escenas
		.map((e, i) => ({e, i}))
		.filter(({e}) => e.ocultar_pill)
		.map(({e, i}) => [ini[i], ini[i] + cuadrosDe(e, d.fps)] as const);
	let opPill = 1;
	for (const [s, t] of ocultos) {
		opPill = Math.min(opPill, interpolate(f, [s - 4, s, t, t + 5], [1, 0, 0, 1], salida));
	}

	return (
		<AbsoluteFill style={{background: 'radial-gradient(130% 90% at 50% 25%, #14503a 0%, #0b2e21 50%, #05130d 100%)'}}>
			<Bokeh />
			<Nieve n={70} semilla="atras" tam={[2, 6]} vel={[1.4, 3.4]} opacidad={0.7} />
			<Banquina />
			{/* fotos dentro de la ventana */}
			<div
				style={{
					position: 'absolute',
					left: VENTANA.x,
					top: VENTANA.y,
					width: VENTANA.w,
					height: VENTANA.h,
					borderRadius: 18,
					overflow: 'hidden',
					background: '#0a0a0a',
				}}
			>
				{d.escenas.map((e, i) => (
					<Sequence key={e.id} from={ini[i]} durationInFrames={cuadrosDe(e, d.fps) + OV} layout="none">
						<CapaFoto e={e} proyecto={d.proyecto} dur={cuadrosDe(e, d.fps)} primera={i === 0} />
					</Sequence>
				))}
			</div>
			<MarcoVentana />
			<Nieve n={34} semilla="frente" tam={[3, 9]} vel={[3.2, 6.2]} opacidad={0.85} />
			{d.escenas.map((e, i) => (
				<Sequence key={`t-${e.id}`} from={ini[i]} durationInFrames={cuadrosDe(e, d.fps)} layout="none">
					<CapaTexto e={e} dur={cuadrosDe(e, d.fps)} primera={i === 0} />
				</Sequence>
			))}
			{(d.bloques ?? []).map((b, i) => {
				const dur = d.escenas.slice(b.desde, b.hasta + 1).reduce((a, e) => a + cuadrosDe(e, d.fps), 0);
				return (
					<Sequence key={`b-${i}`} from={ini[b.desde]} durationInFrames={dur} layout="none">
						<BloqueTexto b={b} dur={dur} />
					</Sequence>
				);
			})}
			<Pill texto={d.despacho} opacidad={opPill} />
			<Marco />
			<Guirnalda />
		</AbsoluteFill>
	);
};
