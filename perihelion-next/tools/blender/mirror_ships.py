# The Mirror League's ships, for the game: src/assets/mirror-ships.glb and its shade map. The designs are in new_powers.py.
#   python tools/blender/mirror_ships.py, then node tools/blender/pack.mjs src/assets/mirror-ships.glb if Blender could not compress it
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from new_powers import FLEETS, LOD
from kit import fleet, run

run('mirror_ships', 'mirror-ships', lambda: fleet(FLEETS['league'], LOD, 100, 1.8))
