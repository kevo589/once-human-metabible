# Map data scripts

Rebuild the spawn pins from TH.GL (oncehuman.th.gl) data.

1. Put the downloads in `scripts/map-data/thgl-data/` (git-ignored, third-party data):
   - `default.raw`, `winter.raw`, `isles.raw` — node files from `https://cdn.th.gl/once-human/nodes/`
     (`default.<hash>.raw`, `north_snow_pve.<hash>.raw`, `isles_of_abyss.<hash>.raw`; the hash changes with game updates)
   - `en.json` — the English dictionary under `https://cdn.th.gl/once-human/` (`dict/` or `dicts/`)
2. Run from the repo root:
   - `node scripts/map-data/gen-biomech.cjs src/data/biomechSpawns.json`
   - `node scripts/map-data/gen-facilities.cjs <output.json>` (check the output shape against the facility data before replacing it)

`thgl.cjs` + `cbor.cjs` decode TH.GL's CBOR `.raw` files.
Coordinates: lat = p0·256/8200 − 256, lng = p1·256/8200 + 256. Isles test: lat ≤ −268 and lng ≤ 235.
