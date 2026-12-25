# The Deepwell Union's ships, for the game: src/assets/deep-ships.glb and its shade map. The designs are in new_powers.py.
#   python tools/blender/deep_ships.py, then node tools/blender/pack.mjs src/assets/deep-ships.glb if Blender could not compress it
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from new_powers import FLEETS, LOD
from kit import K, fleet, run

K.dress = dict(size=0.05, bays=0.18, copper=True)
run('deep_ships', 'deep-ships', lambda: fleet(FLEETS['union'], LOD, 100, 1.8))
