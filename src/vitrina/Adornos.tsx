import React from 'react';
import {random, useCurrentFrame} from 'remotion';

export const W = 1080;
export const H = 1920;

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/* ---------- Nieve ---------- */
export const Nieve: React.FC<{n: number; semilla: string; tam: [number, number]; vel: [number, number]; opacidad: number}> = ({
	n,
	semilla,
	tam,
	vel,
	opacidad,
}) => {
	const f = useCurrentFrame();
	const copos = Array.from({length: n}, (_, i) => {
		const r = (k: string) => random(`${semilla}-${k}-${i}`);
		const t = lerp(tam[0], tam[1], r('t'));
		const v = lerp(vel[0], vel[1], r('v'));
		const y = ((r('y') * (H + 80) + f * v) % (H + 80)) - 40;
		const x = r('x') * W + Math.sin(f * 0.02 * (0.5 + r('s')) + r('p') * 6.28) * (14 + 26 * r('a'));
		return <circle key={i} cx={x} cy={y} r={t} fill="#fff" opacity={opacidad * (0.55 + 0.45 * r('o'))} />;
	});
	return (
		<svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0}}>
			{copos}
		</svg>
	);
};

/* ---------- Luces desenfocadas (bokeh) ---------- */
export const Bokeh: React.FC = () => {
	const f = useCurrentFrame();
	const colores = ['#ffcf5a', '#ff5a4d', '#5ee08f', '#ffe9b0'];
	return (
		<svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0}}>
			<defs>
				{colores.map((c, i) => (
					<radialGradient id={`bk${i}`} key={i}>
						<stop offset="0%" stopColor={c} stopOpacity="0.55" />
						<stop offset="70%" stopColor={c} stopOpacity="0.16" />
						<stop offset="100%" stopColor={c} stopOpacity="0" />
					</radialGradient>
				))}
			</defs>
			{Array.from({length: 22}, (_, i) => {
				const r = (k: string) => random(`bk-${k}-${i}`);
				const rad = 50 + r('r') * 110;
				const x = r('x') * W + Math.sin(f * 0.012 + r('p') * 6) * 30;
				const y = r('y') * H + Math.cos(f * 0.01 + r('q') * 6) * 24;
				const pulso = 0.65 + 0.35 * Math.sin(f * 0.05 + r('z') * 9);
				return <circle key={i} cx={x} cy={y} r={rad} fill={`url(#bk${i % 4})`} opacity={pulso} />;
			})}
		</svg>
	);
};

/* ---------- Destellos ---------- */
const Estrella: React.FC<{x: number; y: number; s: number; o: number}> = ({x, y, s, o}) => (
	<path
		transform={`translate(${x} ${y}) scale(${s})`}
		d="M0,-1 L0.2,-0.2 L1,0 L0.2,0.2 L0,1 L-0.2,0.2 L-1,0 L-0.2,-0.2Z"
		fill="#fff6d6"
		opacity={o}
	/>
);

export const Destellos: React.FC<{puntos: [number, number][]}> = ({puntos}) => {
	const f = useCurrentFrame();
	return (
		<svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0}}>
			{puntos.map(([x, y], i) => {
				const ciclo = (Math.sin(f * 0.09 + i * 1.9) + 1) / 2;
				return <Estrella key={i} x={x} y={y} s={10 + 22 * ciclo} o={0.25 + 0.75 * ciclo} />;
			})}
		</svg>
	);
};

/* ---------- Lazo ---------- */
export const Lazo: React.FC<{x: number; y: number; escala?: number; giro?: number}> = ({x, y, escala = 1, giro = 0}) => (
	<g transform={`translate(${x} ${y}) rotate(${giro}) scale(${escala})`}>
		<defs>
			<linearGradient id="lazoRojo" x1="0" y1="0" x2="0" y2="1">
				<stop offset="0%" stopColor="#f0444a" />
				<stop offset="100%" stopColor="#a3121a" />
			</linearGradient>
		</defs>
		<path d="M-6,8 L-52,98 L-26,84 L-12,112 L6,16Z" fill="url(#lazoRojo)" stroke="#6b0a10" strokeWidth="3" strokeLinejoin="round" />
		<path d="M6,8 L52,98 L26,84 L12,112 L-6,16Z" fill="url(#lazoRojo)" stroke="#6b0a10" strokeWidth="3" strokeLinejoin="round" />
		<path d="M0,0 C-30,-58 -110,-62 -104,-12 C-100,32 -40,22 0,0Z" fill="url(#lazoRojo)" stroke="#6b0a10" strokeWidth="3" strokeLinejoin="round" />
		<path d="M0,0 C30,-58 110,-62 104,-12 C100,32 40,22 0,0Z" fill="url(#lazoRojo)" stroke="#6b0a10" strokeWidth="3" strokeLinejoin="round" />
		<path d="M-14,-6 C-40,-34 -80,-38 -86,-16" fill="none" stroke="#ff9aa0" strokeWidth="4" strokeLinecap="round" opacity="0.7" />
		<path d="M14,-6 C40,-34 80,-38 86,-16" fill="none" stroke="#ff9aa0" strokeWidth="4" strokeLinecap="round" opacity="0.7" />
		<ellipse cx="0" cy="4" rx="17" ry="15" fill="url(#lazoRojo)" stroke="#6b0a10" strokeWidth="3" />
	</g>
);

/* ---------- Acebo ---------- */
export const Acebo: React.FC<{x: number; y: number; escala?: number; giro?: number}> = ({x, y, escala = 1, giro = 0}) => (
	<g transform={`translate(${x} ${y}) rotate(${giro}) scale(${escala})`}>
		{[-40, 22, 84].map((a) => (
			<g key={a} transform={`rotate(${a})`}>
				<path d="M0,0 Q40,-40 96,0 Q40,40 0,0Z" fill="#1d7a3d" stroke="#0b3b1c" strokeWidth="3" strokeLinejoin="round" />
				<path d="M4,0 L84,0" stroke="#7fd694" strokeWidth="3" strokeLinecap="round" opacity="0.8" />
			</g>
		))}
		{[
			[-8, -6],
			[10, 4],
			[-2, 14],
		].map(([cx, cy], i) => (
			<g key={i}>
				<circle cx={cx} cy={cy} r="13" fill="#d8232c" stroke="#7a0a10" strokeWidth="2.5" />
				<circle cx={(cx as number) - 4} cy={(cy as number) - 4} r="3.5" fill="#fff" opacity="0.8" />
			</g>
		))}
	</g>
);

/* ---------- Guirnalda superior ---------- */
type Arco = {p0: [number, number]; c: [number, number]; p1: [number, number]};
const ARCOS: Arco[] = [
	{p0: [-40, 14], c: [270, 270], p1: [540, 46]},
	{p0: [540, 46], c: [810, 270], p1: [1120, 14]},
];
const bez = (a: Arco, t: number): [number, number] => [
	(1 - t) ** 2 * a.p0[0] + 2 * (1 - t) * t * a.c[0] + t ** 2 * a.p1[0],
	(1 - t) ** 2 * a.p0[1] + 2 * (1 - t) * t * a.c[1] + t ** 2 * a.p1[1],
];
const tang = (a: Arco, t: number): [number, number] => [
	2 * (1 - t) * (a.c[0] - a.p0[0]) + 2 * t * (a.p1[0] - a.c[0]),
	2 * (1 - t) * (a.c[1] - a.p0[1]) + 2 * t * (a.p1[1] - a.c[1]),
];

const VERDES = ['#0e3a21', '#14502c', '#1b6b3a', '#237a43', '#2e9150'];
const LUCES = ['#ff4f4f', '#ffd24a', '#fff4d6', '#5be38f'];

export const Guirnalda: React.FC = () => {
	const f = useCurrentFrame();
	const agujas: React.ReactNode[] = [];
	ARCOS.forEach((a, ai) => {
		const N = 120;
		for (let k = 0; k <= N; k++) {
			const t = k / N;
			const [px, py] = bez(a, t);
			const [tx, ty] = tang(a, t);
			const ang = Math.atan2(ty, tx);
			for (const lado of [-1, 1]) {
				const r = (s: string) => random(`ag-${ai}-${k}-${lado}-${s}`);
				const desv = lado * (0.55 + r('d') * 0.75);
				const largo = 34 + r('l') * 34;
				const a2 = ang + desv;
				agujas.push(
					<line
						key={`${ai}-${k}-${lado}`}
						x1={px}
						y1={py}
						x2={px + Math.cos(a2) * largo}
						y2={py + Math.sin(a2) * largo}
						stroke={VERDES[Math.floor(r('c') * VERDES.length)]}
						strokeWidth={5 + r('w') * 3}
						strokeLinecap="round"
					/>,
				);
			}
		}
	});

	const luces: React.ReactNode[] = [];
	ARCOS.forEach((a, ai) => {
		for (let k = 1; k < 13; k++) {
			const t = k / 13;
			const [px, py] = bez(a, t);
			const x = px;
			const y = py + 34;
			const i = ai * 13 + k;
			const tw = 0.55 + 0.45 * Math.sin(f * 0.22 + i * 1.7);
			const col = LUCES[i % LUCES.length];
			luces.push(
				<g key={`l${i}`} opacity={0.5 + 0.5 * tw}>
					<circle cx={x} cy={y} r={20 + 8 * tw} fill={col} opacity={0.22} />
					<circle cx={x} cy={y} r={8} fill={col} stroke="#00000055" strokeWidth="1.5" />
					<circle cx={x - 2} cy={y - 2.5} r={2.6} fill="#fff" opacity="0.85" />
				</g>,
			);
		}
	});

	const bolas: React.ReactNode[] = [];
	const defs: [number, number, number, string][] = [
		[0, 0.3, 26, '#d8232c'],
		[0, 0.7, 22, '#f2c14e'],
		[1, 0.3, 22, '#f2c14e'],
		[1, 0.7, 26, '#d8232c'],
	];
	defs.forEach(([ai, t, r, col], i) => {
		const [px, py] = bez(ARCOS[ai], t);
		const bal = Math.sin(f * 0.06 + i * 2) * 3;
		bolas.push(
			<g key={`b${i}`} transform={`rotate(${bal} ${px} ${py + 8})`}>
				<line x1={px} y1={py + 6} x2={px} y2={py + 60} stroke="#c9a24a" strokeWidth="2.5" />
				<rect x={px - 7} y={py + 56} width="14" height="9" rx="2" fill="#d9b25a" />
				<circle cx={px} cy={py + 62 + r} r={r} fill={col} stroke="#00000044" strokeWidth="2" />
				<circle cx={px} cy={py + 62 + r} r={r - 6} fill="none" stroke="#ffffff55" strokeWidth="2" />
				<ellipse cx={px - r * 0.35} cy={py + 62 + r * 0.6} rx={r * 0.22} ry={r * 0.32} fill="#fff" opacity="0.65" />
			</g>,
		);
	});

	return (
		<svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0}}>
			{ARCOS.map((a, i) => (
				<path
					key={i}
					d={`M${a.p0[0]},${a.p0[1]} Q${a.c[0]},${a.c[1]} ${a.p1[0]},${a.p1[1]}`}
					stroke="#0a2f19"
					strokeWidth="30"
					fill="none"
					strokeLinecap="round"
				/>
			))}
			{agujas}
			{luces}
			{bolas}
			<Lazo x={540} y={52} escala={0.85} />
			<Lazo x={22} y={26} escala={0.6} giro={-18} />
			<Lazo x={1058} y={26} escala={0.6} giro={18} />
		</svg>
	);
};

/* ---------- Marco de bastón de caramelo ---------- */
export const Marco: React.FC = () => (
	<svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0}}>
		<rect x="16" y="16" width={W - 32} height={H - 32} rx="46" fill="none" stroke="#fdf6ee" strokeWidth="18" />
		<rect x="16" y="16" width={W - 32} height={H - 32} rx="46" fill="none" stroke="#d32a2f" strokeWidth="18" strokeDasharray="28 28" />
		<rect x="31" y="31" width={W - 62} height={H - 62} rx="34" fill="none" stroke="#f1c85e" strokeWidth="3" opacity="0.9" />
		<rect x="5" y="5" width={W - 10} height={H - 10} rx="52" fill="none" stroke="#00000066" strokeWidth="3" />
	</svg>
);

/* ---------- Banco de nieve inferior ---------- */
export const Banquina: React.FC = () => (
	<svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0}}>
		<defs>
			<linearGradient id="nieveBanco" x1="0" y1="0" x2="0" y2="1">
				<stop offset="0%" stopColor="#ffffff" />
				<stop offset="100%" stopColor="#bcd3e8" />
			</linearGradient>
		</defs>
		<path
			d="M0,1790 C120,1730 260,1800 430,1762 C600,1724 760,1790 920,1752 C990,1736 1040,1752 1080,1770 L1080,1920 L0,1920Z"
			fill="url(#nieveBanco)"
			opacity="0.96"
		/>
	</svg>
);
