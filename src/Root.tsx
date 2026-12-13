// Copyright (c) 2026 Enrique Rocha (@soyenriquerocha)
// SPDX-License-Identifier: MIT
// id: er-2f298797
import {Composition} from 'remotion';
import {Reel} from './reel/Reel';
import {Vitrina} from './vitrina/Vitrina';
import {datosVacios, duracionTotal, type DatosVitrina} from './vitrina/datos';
import {EdicionBase, edicionVacia, type Edicion} from './esquema/edicion';

/**
 * Una sola composición. La duración sale de la EDL (`duracion_s`) vía calculateMetadata,
 * así cada render dura lo que diga edicion-vN.json y no lo que diga este archivo.
 * Ojo: Remotion NO valida las props contra el schema al renderizar; eso lo hace herramientas/validar.ts.
 */
export const RemotionRoot: React.FC = () => (
	<>
	<Composition
		id="Reel"
		component={Reel}
		schema={EdicionBase}
		fps={30}
		width={1440}
		height={2560}
		durationInFrames={90}
		defaultProps={edicionVacia}
		calculateMetadata={({props}: {props: Edicion}) => ({
			durationInFrames: Math.max(1, Math.round(props.duracion_s * 30)),
		})}
	/>
	{/* Montaje de fotos de producto con marco navideño (1080×1920, sin audio): props = proyectos/<slug>/vitrina-vN.json */}
	<Composition
		id="Vitrina"
		component={Vitrina}
		width={1080}
		height={1920}
		fps={30}
		durationInFrames={90}
		defaultProps={datosVacios}
		calculateMetadata={({props}: {props: DatosVitrina}) => ({
			durationInFrames: Math.max(1, duracionTotal(props)),
			fps: props.fps,
		})}
	/>
	</>
);
