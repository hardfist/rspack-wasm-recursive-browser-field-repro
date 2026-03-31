process.env.RSPACK_BINDING ??= "@rspack/binding-wasm32-wasi";
process.env.NAPI_RS_FORCE_WASI ??= "1";
process.env.WASM ??= "1";
process.env.CI ??= "1";
process.env.NODE_NO_WARNINGS ??= "1";
process.env.RSPACK_LOADER_WORKER_THREADS ??= "1";
process.env.NAPI_RS_ASYNC_WORK_POOL_SIZE ??= "1";

const path = require("node:path");
const fs = require("node:fs");
const rspack = require("@rspack/core");

const dist = path.resolve(__dirname, "dist");
fs.mkdirSync(dist, { recursive: true });

console.log("rspack wasm recursive browser-field repro");
console.log({
  binding: process.env.RSPACK_BINDING,
  NAPI_RS_FORCE_WASI: process.env.NAPI_RS_FORCE_WASI,
  WASM: process.env.WASM,
  CI: process.env.CI,
  RSPACK_LOADER_WORKER_THREADS: process.env.RSPACK_LOADER_WORKER_THREADS,
  NAPI_RS_ASYNC_WORK_POOL_SIZE: process.env.NAPI_RS_ASYNC_WORK_POOL_SIZE
});

const compiler = rspack({
  context: path.resolve(__dirname, "fixtures"),
  entry: "./index.js",
  target: "async-node",
  mode: "development",
  devtool: false,
  node: {
    __dirname: "mock",
    __filename: "mock"
  },
  output: {
    path: dist,
    filename: "bundle.js"
  },
  resolve: {
    modules: [path.resolve(__dirname, "fixtures/node_modules"), "node_modules"],
    mainFields: ["browser", "main"],
    aliasFields: ["browser"],
    extensions: [".js", ".json"]
  }
});

console.log("build start");

let settled = false;
compiler.run((err, stats) => {
  settled = true;
  console.log("run callback", {
    err: !!err,
    hasStats: !!stats,
    hasErrors: stats?.hasErrors?.()
  });

  if (err) {
    console.error(err);
  }

  compiler.close((closeErr) => {
    console.log("close callback", { closeErr: !!closeErr });
    if (closeErr) {
      console.error(closeErr);
    }
    process.exit(closeErr ? 1 : 0);
  });
});

setInterval(() => {
  console.log("heartbeat", {
    settled,
    rss: process.memoryUsage().rss
  });
}, 1000);
