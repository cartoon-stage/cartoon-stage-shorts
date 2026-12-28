import { Config } from "@remotion/cli/config";

// Draws with the graphics chip. If a picture comes out black, try "swangle" (slower, works everywhere).
Config.setChromiumOpenGlRenderer("angle");
Config.setVideoImageFormat("jpeg");
Config.setJpegQuality(95);
Config.setOverwriteOutput(true);
