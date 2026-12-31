# The people and animals

Everything here is made from free material and packed into one file, `src/assets/people.bin` (about 1 MB).

| What | From | Licence |
|---|---|---|
| Bodies, faces, bone weights | MakeHuman, through [mpfb2](https://github.com/makehumancommunity/mpfb2) | CC0 |
| Movement | Carnegie Mellon motion capture, [BVH copy](https://github.com/una-dinosauria/cmu-mocap) | Free for any use |
| Clothes, hats, tools, animals | Made here | Ours |

The data used in this project was obtained from mocap.cs.cmu.edu. The database was created with funding from NSF EIA-0196217.

- `mocap.py`: reads a recording, finds the stretch that loops best, turns it to face forward. `CLIPS` lists the takes.
- `bodies.py`: builds a body, cuts clothes from MakeHuman's own clothing surfaces, makes hats and hair.
- `build.py`: writes the bodies and the movement. `beasts.py`: horse, ox, sheep, dog and packs, with their walks.
- `pack.mjs`: three levels of detail each, then one file.
- `../../src/people.js` draws them: one texture holds every bone of every frame, and each person is one instance.

To rebuild (needs Python with `bpy`, `numpy`, `scikit-image`; set `MPFB` and `CMU` to the two downloads):

```sh
for k in man gown woman boy girl; do python3 tools/people/build.py /tmp/people $k & done; wait
python3 tools/people/build.py /tmp/people
python3 tools/people/beasts.py /tmp/people
node tools/people/pack.mjs /tmp/people
npm run check
```

A new movement is one line in `CLIPS` and one line in `DO` (`src/people.js`), which matches the words for what someone is doing.
