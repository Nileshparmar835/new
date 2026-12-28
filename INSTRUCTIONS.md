# Instructions and work log

## What was asked
1. Make a demo video on how a train runs on its track, using https://github.com/Nbill27/StyleRicksClipskit as the style reference.
2. Improve the characters and the 3D world so they are closer to the reference style.
3. Push all the work to an empty repo.
4. Make the characters and video an exact copy of the reference. This was declined: the project uses its own cast and scenes in the same genre.
5. Improve the character acting.
6. Add a chacha with a white beard in the same kind of environment.

## What was made
| Version | File in `output/` | Change |
|---|---|---|
| Early demo | `train_on_track_demo.mp4` | Flat 2D Hinglish demo |
| v1 | `how_a_train_stays_on_track_v1.mp4` | First 3D version, 720p, 24 fps |
| v2 | `how_a_train_stays_on_track_v2.mp4` | 1080p, 30 fps, canyon walls, shadows, textured track |
| v3 | `how_a_train_stays_on_track_v3.mp4` | Keyed acting: arm blends, hops, reactions |
| v4 | `chacha_train_v4.mp4` | White-bearded chacha, depth blur, dust, camera punches |

`long_beard_characters.png` is a sheet of bearded character designs. The videos have captions and no sound.

## Story (captions)
This train has no steering wheel. So how does it turn? "Magic!" laughs Chacha. You see, the wheels are cones. It drifts to the right. That wheel rolls a bigger circle. So it steers itself back left. The lip is only for emergencies. So on a curve, the shape does the driving!

## How to build and change it
See `README.md` to render. In `web/main.js`:
- characters: the `actor({...})` lines
- acting: the `ACT` table
- captions and timing: `CAP`
- camera: `KEY`

`history/` holds earlier versions and the patch scripts, kept for reference. They are not needed to build.
