import { Engine, World } from "@waldrumpus/orb";
import { GameScene } from "./GameScene";
import { WORLD_HEIGHT, WORLD_WIDTH, WORLD_ZOOM } from "./parameters";

const width = WORLD_WIDTH;
const height = WORLD_HEIGHT;
const zoom = WORLD_ZOOM;
const world = new World();
const scene = new GameScene(width, height, world);
const engine = new Engine(width, height, scene, document.title, zoom);

engine.debug.watchWorld(world);
engine.debug.show();
engine.start();
