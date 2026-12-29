import { Engine } from "@waldrumpus/orb";
import { GameScene } from "./GameScene";

const width = 200;
const height = 180;
const zoom = 4;
const scene = new GameScene(width, height);
const engine = new Engine(width, height, scene, document.title, zoom);

engine.start();
