const { test } = require("node:test");
const assert = require("node:assert/strict");
const { createHash } = require("node:crypto");
const fs = require("node:fs");
const { tmpdir } = require("node:os");
const { join } = require("node:path");
const { verifyPrograms } = require("../scripts/verify-programs");
const { verifyTargetArch } = require("../scripts/verify-package");
const { files, model } = require("../app/whisper");
const { program } = require("../app/on-device");
const { build } = require("../package.json");

const digest = createHash("sha256").update("model").digest("hex");
test("cross-architecture packages require a matching Whisper build", () => {
  assert.throws(
    () => verifyTargetArch("darwin", "arm64", "x64"),
    /Set OPENSKY_BUILD_ARCH=arm64/,
  );
  assert.doesNotThrow(() => verifyTargetArch("darwin", "arm64", "arm64"));
  assert.doesNotThrow(() => verifyTargetArch("win32", "x64", "x64"));
  assert.doesNotThrow(() => verifyTargetArch("linux", "arm64", "x64"));
});

test("packaging rejects a Whisper build marker for a different CPU", async (t) => {
  const projectDir = fs.mkdtempSync(join(tmpdir(), "opensky-arch-"));
  t.after(() => fs.rmSync(projectDir, { recursive: true, force: true }));
  const marker = join(projectDir, "vendor", "whisper", "package");
  fs.mkdirSync(marker, { recursive: true });
  fs.writeFileSync(join(marker, ".build-arch"), "x64");
  const verifyPackage = require("../scripts/verify-package");
  const arm64 = require("builder-util").Arch.arm64;
  await assert.rejects(
    verifyPackage({
      appOutDir: projectDir,
      electronPlatformName: "darwin",
      arch: arm64,
      packager: { projectDir },
    }),
    /Whisper was built for x64/,
  );
});

for (const [platform, key] of [
  ["darwin", "mac"],
  ["win32", "win"],
]) {
  const folders = {
    whisper: files(platform),
    llama: [program(platform), "LICENSE"],
  };
  test(`${key} packages only the expected speech and model files`, (t) => {
    const root = fs.mkdtempSync(join(tmpdir(), "opensky-programs-"));
    t.after(() => fs.rmSync(root, { recursive: true, force: true }));
    const check = () => verifyPrograms(root, platform, digest);
    for (const [name, expected] of Object.entries(folders)) {
      fs.mkdirSync(join(root, name));
      for (const file of expected)
        fs.writeFileSync(
          join(root, name, file),
          file === model ? "model" : "fixture",
        );
    }
    check();
    for (const [name, expected] of Object.entries(folders)) {
      const stale = join(root, name, "old-server");
      fs.writeFileSync(stale, "fixture");
      assert.throws(check, /Unexpected file in/);
      fs.unlinkSync(stale);
      const needed = join(root, name, expected[0]);
      fs.unlinkSync(needed);
      assert.throws(check, /Missing (?:whisper|llama) component/);
      fs.writeFileSync(needed, "fixture");
    }
    fs.writeFileSync(join(root, "whisper", model), "other");
    assert.throws(check, /does not match its checksum/);
  });
  test(`${key} includes only the expected speech files`, () => {
    const speech = (build[key].extraResources ?? []).find(
      ({ to }) => to === "whisper",
    );
    assert.deepEqual(speech, {
      from: "vendor/whisper/package",
      to: "whisper",
      filter: files(platform),
    });
  });
}
