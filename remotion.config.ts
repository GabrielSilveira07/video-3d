import fs from "node:fs";
import { Config } from "@remotion/cli/config";

// WebGL por software (sem GPU no container): SwiftShader via ANGLE.
Config.setChromiumOpenGlRenderer("swangle");
Config.setVideoImageFormat("jpeg");
Config.setJpegQuality(92);

// Usa o Chrome headless já instalado no ambiente, se existir (evita download).
const HEADLESS =
  "/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell";
if (fs.existsSync(HEADLESS)) {
  Config.setBrowserExecutable(HEADLESS);
}
