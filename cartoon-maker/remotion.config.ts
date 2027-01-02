import { Config } from "@remotion/cli/config";

Config.setVideoImageFormat("jpeg");
Config.setJpegQuality(95);
Config.setColorSpace("bt709"); // what YouTube and Facebook expect
Config.setOverwriteOutput(true);

// Optional: use an already installed Chrome instead of Remotion's download.
if (process.env.CARTOON_BROWSER) {
  Config.setBrowserExecutable(process.env.CARTOON_BROWSER);
}
