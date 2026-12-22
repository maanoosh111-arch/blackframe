# BLACKFRAME

A browser-first tactical FPS prototype inspired by body-worn-camera presentation. This is an original project: use original names, maps, models, audio and UI assets.

## Requirements
- Node.js 20+
- npm 10+

## Run the client prototype
```bash
npm install
npm run dev
```
Open http://localhost:5173, click ENTER TRAINING, then use WASD, mouse and left click. Press R to reload.

## Project layout
- `apps/client`: Three.js browser client and current playable greybox prototype.
- `apps/server`: Colyseus server scaffold for authoritative multiplayer.
- `packages`: shared game contracts and configuration (next implementation step).

## Current prototype scope
- Industrial greybox training arena
- First-person camera and pointer lock
- Basic movement and weapon silhouette
- Hitscan shooting against stationary training targets
- Ammo and reload UI
- Fog, shadows, ACES tone mapping and subtle camera motion

## Not production-ready yet
The current prototype is a local single-player greybox. It does not yet include Rapier collision integration, animated character rigs, bots, network replication, matchmaking, persistent profiles, anti-cheat, final art, or production audio. The server is a starting scaffold, not a secure competitive server.

## Next milestones
1. Add Rapier character controller and collision world.
2. Replace placeholder gun with rigged GLB weapon and animation state machine.
3. Add AI bots with perception, navigation and combat.
4. Add shared protocol package and server-authoritative movement/combat.
5. Add lobby, matchmaking and game modes.
6. Build a proper PBR asset pipeline and scalable post-processing presets.


## Render deployment
A starter `render.yaml` is included for a static client and Node game-server service.
1. Push this repository to a Git provider supported by Render.
2. In Render, choose **New > Blueprint** and select the repository.
3. Review the two services and deploy the Blueprint.
4. Configure the client with the deployed server URL when the network client is implemented.

The current browser prototype does not connect to the server yet. The server service is a scaffold.
