# Rebuilding the Smash Fable players

Kay Lousberg’s [CC0 KayKit](../THIRD_PARTY.txt) rigs and animation clips drive eight original articulated characters. The renderer hides the stock meshes. `heads.cjs` models faces, hair and headgear. `bodies.cjs` models costumes, armor and moving cloth. `build.cjs` adds the rackets, adjusts the proportions and poses the joints for tennis.

## Get the rigs

From this directory, create the three folders below and copy the **animated GLB** files into them. The two version 1.0 archives keep the GLBs under `addons/…/Characters/gltf/`.

| Source | Local folder | Files |
| --- | --- | --- |
| [Adventurers 1.0](https://github.com/KayKit-Game-Assets/KayKit-Character-Pack-Adventures-1.0) | `source/Adventures-1.0/` | `Mage.glb`, `Knight.glb`, `Rogue.glb`, `Barbarian.glb` |
| [Adventurers 2.0](https://kaylousberg.com/game-assets/characters-adventurers) · [Ranger](https://kitpile.com/en/assets/ranger-20) | `source/Adventurers-2.0/` | `Ranger.glb` |
| [Skeletons 1.0](https://github.com/KayKit-Game-Assets/KayKit-Character-Pack-Skeletons-1.0) | `source/Skeletons-1.0/` | `Skeleton_Mage.glb`, `Skeleton_Warrior.glb`, `Skeleton_Rogue.glb` |

## Build

Run these commands here with Node.js 24.

```sh
npm install --no-save --package-lock=false three@0.160.1 sharp@0.35.6
node build.cjs
```

The build automatically transfers the Rogue clips to Ranger’s matching joints using `transfer.cjs`. It renders 1,400 transparent sprites across three viewing angles and generates frame metadata from `runtime.js`. The overhead smash uses 21 frames, with contact at phase 0.55. Each frame stores the center of the racket strings for the impact effects.

The close-up has its own 21 poses, in addition to the 77 front and 77 back frames per athlete. For these close-ups, `smash-faces.cjs` attaches a pixel-art head to the animated neck. Each of `ready.webp`, `strike.webp`, and `through.webp` contains eight 256-pixel cells in roster order. The anchor coordinates and scale in `set` are per pose and per character. A depth test keeps the racket, forearm and costume in the correct order. These three art sheets are build inputs only. The game loads the finished sprites.

To install the result, copy `build/heroes.js` to the game root and all eight `build/assets/hero*.webp` files to the game’s `assets/` directory together. The intermediate Ranger GLB, source packs and Node dependencies are only needed during generation.

## Character selection

The selection stands use separate full-body pixel art. The finished sheet in `../assets/lineup.webp` already contains all eight players. To prepare replacement artwork, arrange transparent square poses in a four-column, two-row PNG in the same order as the portraits. Run `node lineup.cjs path/to/sheet.png` and copy `build/assets/lineup.webp` to the game assets. The converter scales the poses to 320 pixels per cell and uses one palette of 256 colours. Adjust the glint positions in `../lineup.js` if the poses change.
