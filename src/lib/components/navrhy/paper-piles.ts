import type { VoteResult } from '#lib/vote-results.ts';
import {
	AmbientLight,
	BoxGeometry,
	Color,
	DirectionalLight,
	InstancedMesh,
	Mesh,
	MeshLambertMaterial,
	Object3D,
	OrthographicCamera,
	PlaneGeometry,
	Scene,
	ShadowMaterial,
	WebGLRenderer
} from 'three';

export type Choice = 'pro' | 'proti' | 'zdrzel';

const MPS = 200;
const COLUMNS = 4; // pro, proti, zdrzel, and the deck, where those who did not vote stay
const DECK = 3;
const PITCH = 0.5; // how far the camera looks down, in radians
const HEADROOM = 96;
const DEAL_EVERY = 8;
const FLIGHT = 700;

type Spot = { x: number; y: number };
type Move = { from: Spot; to: Spot; start: number; lift: number };

const ease = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);

/** 200 sheets of paper, one per MP, and one more for the visitor. One world unit is one CSS pixel. */
export function createPiles(canvas: HTMLCanvasElement, instant: () => boolean) {
	const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true });
	renderer.shadowMap.enabled = true;

	const scene = new Scene();
	const camera = new OrthographicCamera();
	camera.position.set(0, Math.sin(PITCH) * 2000, Math.cos(PITCH) * 2000);
	camera.lookAt(0, 0, 0);
	camera.near = 1;
	camera.far = 5000;

	const sun = new DirectionalLight('#ffffff', 2.4);
	sun.position.set(-500, 1100, 500);
	sun.castShadow = true;
	sun.shadow.mapSize.set(2048, 2048);
	sun.shadow.radius = 6;
	scene.add(new AmbientLight('#ffffff', 1.5), sun);

	const floor = new Mesh(
		new PlaneGeometry(6000, 3000),
		new ShadowMaterial({ color: '#391b17', opacity: 0.16 })
	);
	floor.rotation.x = -Math.PI / 2;
	floor.receiveShadow = true;
	scene.add(floor);

	const box = new BoxGeometry(1, 1, 1);
	const paper = new MeshLambertMaterial({ color: '#ffffff' });
	const sheets = new InstancedMesh(box, paper, MPS);
	sheets.frustumCulled = false;
	sheets.castShadow = true;
	const yours = new Mesh(box, new MeshLambertMaterial({ color: '#9d3f0d' }));
	yours.castShadow = true;
	scene.add(sheets, yours);

	// Fixed irregularities, so that a pile looks like paper and not like a block.
	const wobble = Array.from({ length: MPS }, (_, i) => {
		const r = (n: number) => ((Math.sin((i + 1) * n) * 43758.5453) % 1) * 1;
		sheets.setColorAt(i, new Color().setScalar(0.86 + Math.abs(r(12.98)) * 0.14));
		return { turn: r(78.23) * 0.05, x: r(37.71) * 0.025, z: r(93.98) * 0.025 };
	});

	let width = 0;
	let floorGap = 74; // pixels between the bottom of the canvas and the middle of a pile's base
	let sheet = { w: 0, h: 0, d: 0 };
	let result: VoteResult | null = null;
	let choice: Choice | null = null;
	let moves: Move[] = []; // one per MP, the visitor's sheet last
	let began = 0;
	let frame = 0;
	const dummy = new Object3D();

	const columnX = (column: number) => ((column + 0.5) / COLUMNS - 0.5) * width;

	/** Where every sheet belongs in the current state. Sheet 0 is at the bottom of the deck. */
	function targets(): Spot[] {
		const spots: Spot[] = [];
		const stay = result ? result.nehlasovalo : MPS;
		for (let i = 0; i < stay; i++) spots.push({ x: columnX(DECK), y: i * sheet.h });

		const dealt = result ? [result.pro, result.proti, result.zdrzel] : [0, 0, 0];
		const filled = [0, 0, 0];
		for (let i = MPS - 1; i >= stay; i--) {
			// Always deal to the pile that is furthest behind, so all of them grow together.
			let pile = 0;
			for (let p = 1; p < 3; p++)
				if ((filled[p] + 1) / (dealt[p] || 0.001) < (filled[pile] + 1) / (dealt[pile] || 0.001))
					pile = p;
			spots[i] = { x: columnX(pile), y: filled[pile]++ * sheet.h };
		}

		const pile = choice ? ['pro', 'proti', 'zdrzel'].indexOf(choice) : DECK;
		spots.push(
			choice
				? { x: columnX(pile), y: dealt[pile] * sheet.h }
				: { x: columnX(DECK), y: MPS * sheet.h + 34 }
		);
		return spots;
	}

	function draw(now: number) {
		let moving = false;
		moves.forEach(({ from, to, start, lift }, i) => {
			const t = Math.min(1, Math.max(0, (now - began - start) / FLIGHT));
			if (t < 1) moving = true;
			const k = ease(t);
			const mine = i === MPS;
			const { turn, x, z } = mine ? { turn: 0.07, x: 0, z: 0 } : wobble[i];
			dummy.position.set(
				from.x + (to.x - from.x) * k + x * sheet.w,
				from.y + (to.y - from.y) * k + Math.sin(Math.PI * k) * lift,
				z * sheet.w
			);
			dummy.rotation.set(0, -0.42 + turn, mine && !choice ? 0.08 : 0);
			dummy.scale.set(sheet.w, mine ? Math.max(sheet.h, 2.5) : sheet.h, sheet.d);
			dummy.updateMatrix();
			if (mine) {
				yours.position.copy(dummy.position);
				yours.rotation.copy(dummy.rotation);
				yours.scale.copy(dummy.scale);
			} else sheets.setMatrixAt(i, dummy.matrix);
		});
		sheets.instanceMatrix.needsUpdate = true;
		renderer.render(scene, camera);
		frame = moving ? requestAnimationFrame(draw) : 0; // nothing runs while nothing moves
	}

	function go(animate: boolean) {
		cancelAnimationFrame(frame);
		const to = targets();
		const flying = animate && !instant();
		moves = to.map((spot, i) => {
			const from = flying && moves[i] ? moves[i].to : spot;
			const mine = i === MPS;
			const start = choice && !mine ? 350 + (MPS - 1 - i) * DEAL_EVERY : 0;
			return { from, to: spot, start, lift: from.x === spot.x ? 0 : 46 };
		});
		began = flying ? performance.now() : -1e6;
		draw(performance.now());
	}

	function resize() {
		width = canvas.clientWidth;
		const height = canvas.clientHeight;
		if (!width || !height) return;
		const w = Math.min((width / COLUMNS) * 0.66, 190);
		floorGap = 16 + w * 0.31;
		renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
		renderer.setSize(width, height, false);
		Object.assign(camera, {
			left: -width / 2,
			right: width / 2,
			top: height - floorGap,
			bottom: -floorGap
		});
		camera.updateProjectionMatrix();
		const reach = width / 2 + 300;
		Object.assign(sun.shadow.camera, {
			left: -reach,
			right: reach,
			top: 700,
			bottom: -700,
			near: 1,
			far: 3000
		});
		sun.shadow.camera.updateProjectionMatrix();

		const h = Math.min(1.6, (height - floorGap - HEADROOM) / (MPS * Math.cos(PITCH)));
		sheet = { w, h, d: w * 0.72 };
		go(false);
	}

	const observer = new ResizeObserver(resize);
	observer.observe(canvas);

	return {
		vote(next: Choice, official: VoteResult) {
			choice = next;
			result = official;
			go(true);
		},
		reset() {
			choice = null;
			result = null;
			go(true);
		},
		dispose() {
			cancelAnimationFrame(frame);
			observer.disconnect();
			box.dispose();
			paper.dispose();
			renderer.dispose();
		}
	};
}
