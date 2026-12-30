import { Engine, World } from "@waldrumpus/orb";
import { GameScene } from "./GameScene";

const width = 800;
const height = 600;
const zoom = 1;
const world = new World();
const scene = new GameScene(width, height, world);
const engine = new Engine(width, height, scene, document.title, zoom);

engine.start();
