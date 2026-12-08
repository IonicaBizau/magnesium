"use strict";

/**
 * defaultShell
 * Picks the shell to start when none is set in the settings.
 *
 * @param {String} platform The platform (`process.platform`).
 * @param {Object} env The environment variables.
 * @returns {String} The shell executable.
 */
function defaultShell (platform, env) {
    if (platform === "win32") {
        return env.COMSPEC || "powershell.exe";
    }
    return env.SHELL || (platform === "darwin" ? "/bin/zsh" : "/bin/sh");
}

/**
 * parseCommand
 * Splits a shell command line such as `bash --login` or
 * `"C:\Program Files\Git\bin\bash.exe" -l` into the file and its arguments.
 *
 * @param {String} line The command line.
 * @returns {Array} The parts.
 */
function parseCommand (line) {
    const parts = [];
    const re = /"([^"]*)"|'([^']*)'|(\S+)/g;
    let m;
    while ((m = re.exec(line || ""))) {
        parts.push(m[1] !== undefined ? m[1] : m[2] !== undefined ? m[2] : m[3]);
    }
    return parts;
}

/**
 * resolveShell
 * Returns the file and arguments of the shell to spawn.
 *
 * @param {String} configured The shell from the settings (may be empty).
 * @param {String} platform The platform (`process.platform`).
 * @param {Object} env The environment variables.
 * @returns {Object} An object containing `file` and `args`.
 */
function resolveShell (configured, platform, env) {
    const parts = parseCommand(configured);
    if (!parts.length) {
        return { file: defaultShell(platform, env), args: [] };
    }
    return { file: parts[0], args: parts.slice(1) };
}

module.exports = { defaultShell, parseCommand, resolveShell };
