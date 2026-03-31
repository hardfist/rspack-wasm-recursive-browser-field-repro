# rspack-wasm-recursive-browser-field-repro

Minimal standalone reproduction for a WASM runtime trap in Rspack resolver handling of a recursive `browser` field mapping.

This repo is self-contained. It vendors local tarballs packed from:

- `web-infra-dev/rspack` commit `35d5ae156d308677ea987470b8ae275ab2e512d8`
- `fix: reset chunk.rendered in incremental build (#13544)`

Published `@rspack/core@2.0.0-beta.9` plus published `@rspack/binding-wasm32-wasi@2.0.0-beta.9` did not reproduce this failure locally. The vendored tarballs do.

## Repro

```bash
pnpm install
timeout 20s pnpm run repro
```

The script runs with `node --no-warnings` and `build.cjs` sets these env vars by default:

- `RSPACK_BINDING=@rspack/binding-wasm32-wasi`
- `NAPI_RS_FORCE_WASI=1`
- `WASM=1`
- `CI=1`
- `RSPACK_LOADER_WORKER_THREADS=1`
- `NAPI_RS_ASYNC_WORK_POOL_SIZE=1`

## Expected result

The build should complete or fail with a normal resolver error for the recursive `browser` mapping.

## Actual result

The process traps inside the WASM runtime, for example with output like:

```text
worker (tid = 43) sent an error! memory access out of bounds
RuntimeError: memory access out of bounds
```

Depending on the exact local artifact, the trap may also surface as `RuntimeError: unreachable`.

## Fixture

The minimal trigger is:

```js
require("recursive-file/c");
```

with this package:

```json
{
  "name": "recursive-file",
  "version": "1.0.0",
  "browser": {
    "c.js": "./d.js",
    "./d.js": "./c.js"
  }
}
```
