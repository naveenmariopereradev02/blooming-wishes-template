# Bundled Music Credits

All four bundled tracks are **original compositions written for Blooming Wishes**.
They are synthesised from pure math by [`scripts/generate-music.mjs`](../../scripts/generate-music.mjs):
no samples, loops or third-party recordings are used.

| Track ID | File | Title | Style | Length | Licence |
| --- | --- | --- | --- | --- | --- |
| `music-box` | `music-box.m4a` | Music Box Lullaby | Celesta-style music box, 3/4, 84 BPM, C major | 34 s | [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) |
| `warm-piano` | `warm-piano.m4a` | Warm Piano | Soft piano arpeggios, 4/4, 72 BPM, F major | 27 s | [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) |
| `jingle-bells` | `jingle-bells.m4a` | Jingle Bells | Traditional 1857 Public Domain melody arranged with bells & sleigh-bell shimmer, 4/4, 128 BPM, G major | 30 s | [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) |
| `golden-harp` | `golden-harp.m4a` | Golden Harp | Concert harp & nylon acoustic serenade, 6/8, G major | 32 s | [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) |

**Composer / author:** Naveen Mario Perera (Blooming Wishes), dedicated to the public domain under CC0 1.0.
You may use, modify and redistribute these files for any purpose, including commercially, without attribution.

### Format

32 kHz mono AAC in an `.m4a` container (~80 kbps, 200–360 KB each), which plays in every modern
browser. Each track is rendered into a circular buffer so it loops back to the start smoothly.

### Regenerating

```bash
npm run music   # macOS (uses the built-in `afconvert` encoder)
```

### Adding your own track

Uploaded `.mp3` files in the Studio play **locally only** and are never embedded in shared links.
To ship your own song with a self-hosted copy, place it at `public/music.mp3` (only use music you
have the rights to share).
