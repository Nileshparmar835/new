# How a train stays on track

A 25 s vertical short (1080x1920, 30 fps): three.js world, 2D canvas characters, silent with captions. See `INSTRUCTIONS.md` for the work log.

## Build
    pip install playwright && playwright install chromium
    python render.py 0-750      # run again until all 750 frames exist (each run stops after about 270 s)
    ffmpeg -framerate 30 -i frames/f%04d.jpg -c:v libx264 -crf 20 -pix_fmt yuv420p output/video.mp4

Delete `frames/` after changing the scene, because existing frames are skipped.

## Files
- `web/main.js`: scene, characters, camera, captions and timeline
- `web/rick.js`, `web/rick_ext.js`: character renderer from Nbill27/StyleRicksClipskit
- `web/three.module.js`: three.js
- `web/LilitaOne.ttf`: caption font (SIL Open Font License)

Licence: see `LICENSE`.
