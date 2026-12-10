import { Config } from "@remotion/cli/config";

Config.setVideoImageFormat("jpeg");
Config.setOverwriteOutput(true);
// 3D (Three.js) needs WebGL in headless Chrome: Windows/macOS "angle", Linux servers without GPU "swangle".
type GL = "angle" | "egl" | "swangle" | "swiftshader" | "vulkan" | "angle-egl";
Config.setChromiumOpenGlRenderer((process.env.REMOTION_GL as GL) || (process.platform === "linux" ? "swangle" : "angle"));
