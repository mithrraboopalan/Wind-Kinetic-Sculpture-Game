# Aeolian Foundry

A 2D kinetic-sculpture platformer built with modular HTML5 Canvas and vanilla JavaScript.

## Project Structure

- `index.html` — Game window chrome, HUD, overlays, and canvas host
- `styles.css` — Brass-and-cerulean UI styling and responsive 16:9 viewport
- `play.py` — Optional Python local HTTP launcher (`python play.py`)
- `src/core/math.js` — Vector, angle, collision, and PRNG helpers
- `src/core/input.js` — Keyboard input manager
- `src/core/audio.js` — Procedural Web Audio sound effects
- `src/world/wind.js` — Global wind gusts, ambient motes, and directional wind streams
- `src/world/mechanisms.js` — `WindTurbine`, `DriveBelt`, `Gear`, `ConveyorBelt`, `ShutterDisc`, `WindLift`, and `Platform`
- `src/entities/player.js` — Player automaton with walking, jumping, wind-sail gliding, and wind pulse
- `src/render/background.js` — Parallax golden-hour sky, sunbeams, clouds, and distant kinetic towers
- `src/world/level.js` — Main 4-sector level scene, checkpoints, orbs, and Sanctuary Beacon
- `src/game.js` — Main `Game` loop, camera follow, and HUD synchronization
- `src/main.js` — Bootstrap and UI event wiring

## How to Run

- **Direct:** Open `index.html` in any modern web browser.
- **Local Server:** Run `python play.py` to launch a local server and open the game automatically.

## Controls

- **Move:** `A` / `D` or `Left` / `Right`
- **Jump & Wind-Sail Glide:** `Space`, `W`, or `Up` (hold while falling to glide and catch updrafts)
- **Wind Pulse:** `E` or `Shift` (energizes nearby wind turbines)
- **Reset to Checkpoint:** `R`
- **Toggle Sound:** `M`
