import type { Entity, World } from "@waldrumpus/orb";
import { Color, Junction, Position, Track } from "./components";
import { Path } from "./Path";

type TrackDefinition = {
  to: string;
  path?: (start: Position, end: Position) => Path;
};

type JunctionDefinition = {
  x: number;
  y: number;
} & (
  | { to: readonly [TrackDefinition, ...TrackDefinition[]] }
  | { color: string }
);

export type LevelDefinition = {
  origin: string;
  junctions: Readonly<Record<string, JunctionDefinition>>;
};

export function createLevel(world: World, definition: LevelDefinition) {
  const junctions = new Map<string, Entity>();
  const yardColors: string[] = [];

  for (const [id, node] of Object.entries(definition.junctions)) {
    const position = new Position(node.x, node.y);
    const entity = world.create(position, new Junction([]));
    if ("color" in node) {
      world.add(entity, new Color(node.color));
      yardColors.push(node.color);
    }
    junctions.set(id, entity);
  }

  for (const [id, node] of Object.entries(definition.junctions)) {
    if (!("to" in node)) continue;
    const entity = junctions.get(id)!;
    const junction = world.get(entity, Junction)!;
    const start = world.get(entity, Position)!;
    for (const route of node.to) {
      const destination = junctions.get(route.to);
      if (destination === undefined) {
        throw new Error(`Unknown destination "${route.to}" from "${id}"`);
      }
      const end = world.get(destination, Position)!;
      const path =
        route.path?.(start, end) ??
        new Path(`M ${start.x} ${start.y} L ${end.x} ${end.y}`);
      junction.tracks.push(new Track(path, destination));
    }
  }

  const origin = junctions.get(definition.origin);
  if (origin === undefined || world.get(origin, Junction)!.tracks.length !== 1) {
    throw new Error("The level origin must have one outgoing track");
  }
  if (yardColors.length === 0) {
    throw new Error("The level must have at least one yard");
  }

  return { origin, yardColors };
}

function branchPath(start: Position, end: Position): Path {
  const approachX = end.x - 110;
  const rise = end.y - start.y;
  const bendX = start.x + (approachX - start.x) * 0.39;
  const bendY = start.y + rise * 0.61;
  return new Path(
    `M ${start.x} ${start.y}
     C ${start.x + 46} ${start.y}, ${bendX - 30} ${bendY - rise * 0.33}, ${bendX} ${bendY}
     S ${approachX - 76} ${end.y}, ${approachX} ${end.y}
     H ${end.x}`,
  );
}

const yards = {
  green: { x: 770, y: 117.5, color: "#7dc79c" },
  blue: { x: 770, y: 236.5, color: "#8baac8" },
  amber: { x: 770, y: 355.5, color: "#e0aa71" },
};

export const singleSwitchLevel = {
  origin: "entry",
  junctions: {
    entry: { x: 71.5, y: 236.5, to: [{ to: "switch" }] },
    switch: {
      x: 376,
      y: 236.5,
      to: [
        { to: "green", path: branchPath },
        { to: "blue", path: branchPath },
        { to: "amber", path: branchPath },
      ],
    },
    ...yards,
  },
} satisfies LevelDefinition;

export const twoSwitchLevel = {
  origin: "entry",
  junctions: {
    entry: { x: 71.5, y: 236.5, to: [{ to: "a" }] },
    a: {
      x: 214,
      y: 236.5,
      to: [{ to: "green", path: branchPath }, { to: "b" }],
    },
    b: {
      x: 545,
      y: 236.5,
      to: [{ to: "blue" }, { to: "amber", path: branchPath }],
    },
    ...yards,
  },
} satisfies LevelDefinition;
