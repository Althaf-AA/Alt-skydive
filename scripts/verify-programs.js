const { createHash } = require("node:crypto");
const { existsSync, readdirSync, readFileSync } = require("node:fs");
const { join } = require("node:path");
const { files, model, modelDigest } = require("../app/whisper");
const { program } = require("../app/on-device");

// Compare the whole folder, so nothing left over from an earlier build ships.
function verifyFolder(root, name, expected, command) {
  const dir = join(root, name);
  const found = existsSync(dir) ? readdirSync(dir) : [];
  const missing = expected.find((file) => !found.includes(file));
  if (missing)
    throw Error(
      `Missing ${name} component ${missing}. Run ${command} on the target platform before packaging.`,
    );
  const extra = found.find((file) => !expected.includes(file));
  if (extra) throw Error(`Unexpected file in ${name}: ${extra}`);
}
function verifyWhisper(root, platform, digest = modelDigest) {
  verifyFolder(root, "whisper", files(platform), "npm run whisper");
  const data = readFileSync(join(root, "whisper", model));
  if (createHash("sha256").update(data).digest("hex") !== digest)
    throw Error("The packaged speech model does not match its checksum.");
}
function verifyPrograms(root, platform, digest = modelDigest) {
  verifyWhisper(root, platform, digest);
  verifyFolder(
    root,
    "llama",
    [program(platform), "LICENSE"],
    "npm run servers",
  );
}
module.exports = { verifyPrograms, verifyWhisper };
