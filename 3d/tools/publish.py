"""Freeze the current game into dist/ (what the phone link serves): python tools/publish.py

Copies index.html, the PWA files and js/ into dist/, replacing what was there. Run it after
`node tools/sim.js` passes, so the phone only ever gets a build that works.
"""
import os
import shutil

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DIST = os.path.join(ROOT, 'dist')
FILES = ['index.html', 'three.min.js', 'manifest.json', 'sw.js', 'icon-192.png', 'icon-512.png']

if os.path.isdir(DIST):
    shutil.rmtree(DIST)
os.makedirs(DIST)
for f in FILES:
    shutil.copy2(os.path.join(ROOT, f), os.path.join(DIST, f))
shutil.copytree(os.path.join(ROOT, 'js'), os.path.join(DIST, 'js'))
print('published to', DIST)
