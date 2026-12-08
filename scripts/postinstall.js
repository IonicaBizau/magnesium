"use strict";

// node-pty's prebuilt `spawn-helper` may be installed without the execute
// permission, so starting the shell fails with "posix_spawnp failed".
// See https://github.com/microsoft/node-pty/issues/850
const fs = require("fs")
    , path = require("path")
    ;

if (process.platform === "win32") {
    return;
}

let root = null;
try {
    root = path.dirname(require.resolve("node-pty/package.json"));
} catch (e) {
    return;
}

[
    path.join(root, "prebuilds", `${process.platform}-${process.arch}`, "spawn-helper")
  , path.join(root, "build", "Release", "spawn-helper")
].forEach(file => {
    try {
        fs.chmodSync(file, 0o755);
    } catch (e) {}
});
