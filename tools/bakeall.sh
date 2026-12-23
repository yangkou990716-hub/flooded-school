#!/bin/bash
# tools/bakeall.sh [spp] [first] [areas...] : bakes, one after another, then packs. About a quarter of an hour on two cores for everything at 40 14
cd "$(dirname "$0")/.."; s=${1:-64}; f=${2:-20}; shift 2; for a in ${@:-s1 s2 s3 s4 s5 s6 main k2 k3 k4}; do node tools/bake.mjs $a $s $f 2>&1 | grep -E 'lightmap|rror' | sed "s/^/$a /"; node tools/pack.mjs $a >/dev/null; done; echo all baked
