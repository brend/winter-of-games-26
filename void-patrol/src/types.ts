import { Entity } from "@waldrumpus/orb";
import {
  Position,
  Heading,
  Velocity,
  Thrust,
  Weapon,
  VitalSigns,
} from "./components";

export type PlayerShip = {
  entity: Entity;
  position: Position;
  heading: Heading;
  velocity: Velocity;
  thrust: Thrust;
  weapon: Weapon;
  vitalSigns: VitalSigns;
};
