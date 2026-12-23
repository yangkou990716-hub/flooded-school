#!/bin/bash
cd "$(dirname "$0")/.." && xvfb-run -a -s "-screen 0 1280x800x24" node tools/shot.mjs
