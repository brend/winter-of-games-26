# Orb game template

A TypeScript and Vite starter for browser games using `@waldrumpus/orb`. The starter scene draws a moving square on Orb’s canvas.

From the root of the Orb checkout, create a game with the current template. Use Node.js 20.19+ on the 20.x line, or 22.12+.

```sh
npm ci
npm run build
npm run create-game -- ../my-game
cd ../my-game
npm install
npm run dev
```

The command derives the package name from the new directory and sets the local Orb dependency to the checkout's actual path. `npm install` creates a lockfile for the new game. Later template changes apply to new games; copy changes into existing games as needed.

Set the game title in `index.html`, set the canvas size and zoom in `src/main.ts`, and put your game logic in `src/GameScene.ts`. Orb calls `update(dt)` with elapsed seconds and `render(ctx)` with a 2D canvas context.

Run `npm run typecheck` to check the TypeScript. `npm run build` checks the types and builds the site into `dist/`. Use `npm run preview` to serve that build locally. Vite uses relative URLs so you can host `dist/` at the site root or under a subdirectory.

## Playing Void Patrol

Click the game to focus it for keyboard play. Use **A** and **D** to turn, **W** to thrust, **Space** to fire, and **R** to restart. On a touch screen, use the arrows, **Thrust**, and **Fire** below the playfield. You can hold several buttons at once. Tap **Restart** to start a new round.

## Reusing the touch controls

Copy `src/input/TouchControls.ts` into another browser game. Pass it an array of action names and HTML buttons. For each action, query `isDown(action)` for holds and call `consumePress(action)` once per frame to pick up short taps. Set `mode: "click"` for actions that should follow normal button activation, such as restarting or pausing. The module sets `data-held` on held buttons for styling. Add `touch-action: none` to your hold buttons to keep browser gestures from interrupting them.

Call `destroy()` when removing the controls to release pointers and detach listeners.
