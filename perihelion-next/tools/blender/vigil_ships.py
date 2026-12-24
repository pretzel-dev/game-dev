# The Far Vigil's ships, for the game: src/assets/vigil-ships.glb and its shade map. The designs are in new_powers.py.
#   python tools/blender/vigil_ships.py, then node tools/blender/pack.mjs src/assets/vigil-ships.glb if Blender could not compress it
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from new_powers import FLEETS, LOD
from kit import K, fleet, run

K.dress = dict(size=0.055, bays=0.17, glow=0.5, bare=0.3, paint=0.0)
run('vigil_ships', 'vigil-ships', lambda: fleet(FLEETS['vigil'], LOD, 100, 1.8))
