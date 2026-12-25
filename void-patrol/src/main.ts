import { Engine, World } from "@waldrumpus/orb";
import { GameScene, type GameAction } from "./GameScene";
import { TouchControls } from "./input/TouchControls";
import { WORLD_HEIGHT, WORLD_WIDTH, WORLD_ZOOM } from "./parameters";

const width = WORLD_WIDTH;
const height = WORLD_HEIGHT;
const zoom = WORLD_ZOOM;
const world = new World();
const touch = new TouchControls<GameAction>([
  {
    action: "turnLeft",
    button: document.querySelector<HTMLButtonElement>("#turn-left")!,
  },
  {
    action: "turnRight",
    button: document.querySelector<HTMLButtonElement>("#turn-right")!,
  },
  { action: "thrust", button: document.querySelector<HTMLButtonElement>("#thrust")! },
  { action: "fire", button: document.querySelector<HTMLButtonElement>("#fire")! },
  {
    action: "restart",
    button: document.querySelector<HTMLButtonElement>("#restart")!,
    mode: "click",
  },
]);
const scene = new GameScene(width, height, world, touch);
const engine = new Engine(width, height, scene, document.title, zoom);

engine.start();
