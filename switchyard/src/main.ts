import { Engine, World } from "@waldrumpus/orb";
import { GameScene } from "./GameScene";

const width = 833;
const height = 473;
const zoom = 2;
const world = new World();
const scene = new GameScene(width, height, world);
const engine = new Engine(width, height, scene, document.title, zoom);

engine.start();
