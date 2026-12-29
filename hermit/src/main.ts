import { Engine } from "@waldrumpus/orb";
import { GameScene } from "./GameScene";

const width = 144;
const height = 156;
const zoom = 6;
const scene = new GameScene(width, height);
const engine = new Engine(width, height, scene, document.title, zoom);

engine.start();
