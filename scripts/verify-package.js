// Cross-packaging needs the destination's optional Koffi dependency too.
const { existsSync, readFileSync } = require("node:fs");
const { join } = require("node:path");
const { verifySources } = require("./verify-sources");
const { verifyWhisper } = require("./verify-programs");
function verifyTargetArch(
  platform,
  target,
  build = process.env.OPENSKY_BUILD_ARCH || process.arch,
) {
  if (platform !== "linux" && target !== build)
    throw Error(
      `The ${platform} package targets ${target}, but Whisper was built for ${build}. Set OPENSKY_BUILD_ARCH=${target} for both whisper and electron-builder.`,
    );
}

async function afterPack({ appOutDir, electronPlatformName, arch, packager }) {
  const cpu = require("builder-util").Arch[arch];
  if (electronPlatformName !== "linux") {
    const marker = join(
      packager.projectDir,
      "vendor",
      "whisper",
      "package",
      ".build-arch",
    );
    if (!existsSync(marker))
      throw Error("Missing Whisper architecture marker. Run npm run whisper.");
    verifyTargetArch(
      electronPlatformName,
      cpu,
      readFileSync(marker, "utf8").trim(),
    );
  }
  const root =
    electronPlatformName === "darwin"
      ? join(
          appOutDir,
          packager.appInfo.productFilename + ".app",
          "Contents",
          "Resources",
        )
      : join(appOutDir, "resources");
  const entries = verifySources(
    join(root, "app.asar"),
    packager.projectDir,
    electronPlatformName === "linux"
      ? ["assets/icon.png", "packaging/omarchy/opensky.lua"]
      : [],
  );
  const extra = entries.find(
    (s) => !/^\/(app|assets|node_modules|package\.json)(\/|$)/.test(s),
  );
  if (extra || !entries.includes("/app/main.js"))
    throw Error(
      "Unexpected package contents: " + (extra || "missing app/main.js"),
    );
  const buildTool = entries.find((s) =>
    /\/node_modules\/(?:@electron\/asar|electron-builder|electron-winstaller|glob)\/package\.json$/.test(
      s,
    ),
  );
  if (buildTool)
    throw Error("Unexpected build dependency in app: " + buildTool);
  for (const file of [
    "/app/bar-bounds.js",
    "/app/gateway-url.js",
    "/app/chat-stream.js",
    "/app/controls/worker.js",
    "/app/controls/review-preload.js",
    "/app/controls/review.html",
    "/app/controls/review.css",
    "/app/setup.html",
    "/app/setup-preload.js",
    "/app/helper.html",
    "/app/coach.html",
    "/app/menu.html",
    "/app/menu-preload.js",
    "/app/tokens.css",
    "/app/controls/mac.js",
    "/app/controls/linux.js",
    "/app/controls/windows.js",
    "/app/label-worker.js",
    "/node_modules/tesseract-wasm/dist/tesseract-core.wasm",
    "/node_modules/tesseract-wasm/dist/tesseract-core-fallback.wasm",
    "/node_modules/@tesseract.js-data/eng/4.0.0_best_int/eng.traineddata.gz",
  ]) {
    if (!entries.includes(file))
      throw Error("Missing application file: " + file);
  }
  if (electronPlatformName === "linux") {
    if (!existsSync(join(root, "app.asar.unpacked", "app", "gnome-portal.py")))
      throw Error(
        "The GNOME desktop portal helper must be available to Python.",
      );
    return;
  }
  verifyWhisper(root, electronPlatformName);
  const name = "koffi-" + electronPlatformName + "-" + cpu;
  if (
    !existsSync(
      join(
        root,
        "app.asar.unpacked",
        "node_modules",
        "@koromix",
        name,
        electronPlatformName + "_" + cpu,
        "koffi.node",
      ),
    )
  )
    throw Error(
      "Missing " +
        name +
        ". Install dependencies on the target platform before packaging.",
    );
}
module.exports = afterPack;
module.exports.verifyTargetArch = verifyTargetArch;
