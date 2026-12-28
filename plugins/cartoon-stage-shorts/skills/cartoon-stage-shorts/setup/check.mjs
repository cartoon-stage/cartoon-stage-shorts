// Is this computer ready? Mac and Windows. It only looks: it installs nothing, sends nothing and changes nothing.
//   node setup/check.mjs [--lang es]
// READY = you can start. Exit code 1 = something needed is missing. Python and FFmpeg are for measuring reference shorts and for the movement checks.
import { spawnSync } from "node:child_process";
import fs, { accessSync, constants } from "node:fs";
import os from "node:os";
import path from "node:path";

const es = process.argv.includes("es"), win = process.platform === "win32", mac = process.platform === "darwin";
const t = (a, b) => (es ? b : a);
const run = (cmd, args) => {
  // npm is a .cmd file on Windows, and those only start through the shell. Every word here is fixed text, never something typed by a user.
  const r = spawnSync(cmd, args, { encoding: "utf8", shell: win && cmd === "npm", windowsHide: true, timeout: 30000 });
  return r.error || r.status !== 0 ? null : `${r.stdout}${r.stderr}`.trim();
};
let missing = 0, later = 0;
const line = (ok, need, name, fix) => {
  if (!ok) need ? missing++ : later++;
  console.log(`${ok ? "OK     " : need ? t("MISSING", "FALTA  ") : t("LATER  ", "LUEGO  ")}  ${name}${ok ? "" : `\n         ${fix}`}`);
};

const sys = mac ? "macOS" : win ? "Windows" : process.platform;
line(mac || win, false, `${sys} (${process.arch})`, t("Not tested on this system: it is made for Mac and Windows.", "No se ha probado en este sistema: está hecho para Mac y Windows."));
const major = Number(process.versions.node.split(".")[0]);
line(major >= 18, true, `Node.js ${process.versions.node}`, t("Install the LTS version from nodejs.org (18 or newer).", "Instala la versión LTS desde nodejs.org (18 o posterior)."));
// Remotion has no version for Windows on ARM. The x64 Node.js runs there too.
if (win && process.arch !== "x64") line(false, true, "Node.js x64", t("This is the ARM version of Node.js and Remotion does not work with it. Install the x64 one from nodejs.org.", "Este Node.js es el de ARM y Remotion no funciona con él. Instala el x64 desde nodejs.org."));
const npm = run("npm", ["--version"]);
line(!!npm, true, `npm ${npm ?? ""}`, t("It comes with Node.js. If you just installed it, quit and reopen the Claude app. If not, install Node.js again from nodejs.org.", "Viene con Node.js. Si lo acabas de instalar, cierra del todo la app de Claude y ábrela otra vez. Si no, vuelve a instalar Node.js desde nodejs.org."));
let canWrite = true;
try { accessSync(process.cwd(), constants.W_OK); } catch { canWrite = false; }
line(canWrite, true, t("This folder is writable", "Se puede escribir en esta carpeta"), t("Choose a folder of your own, for example a new one in your home folder.", "Elige una carpeta tuya, por ejemplo una nueva en tu carpeta de usuario."));
let gb = null;
// Called through fs on purpose: an older Node does not have it, and importing it by name would stop this whole check.
try { const s = fs.statfsSync(process.cwd()); gb = (s.bavail * s.bsize) / 1e9; } catch { /* Node older than 18.15 */ }
line(gb === null || gb >= 3, true, t(`Free space: ${gb === null ? "unknown" : gb.toFixed(0) + " GB"}`, `Espacio libre: ${gb === null ? "no se sabe" : gb.toFixed(0) + " GB"}`), t("Free up at least 3 GB.", "Deja libres al menos 3 GB."));

const probe = "import sys, numpy, cv2; sys.stdout.write('%d.%d numpy %s opencv %s' % (sys.version_info[0], sys.version_info[1], numpy.__version__, cv2.__version__))";
const plain = "import sys; assert sys.version_info >= (3, 8); sys.stdout.write('%d.%d' % sys.version_info[:2])";
// .venv = the project's own Python folder. The packages go there, so the Python of the computer is never touched.
const venv = win ? ".venv/Scripts/python.exe" : ".venv/bin/python"; // forward slashes work in PowerShell and in Git Bash
const pythons = [[path.resolve(venv), []], ...(win ? [["py", ["-3"]], ["python", []]] : [["python3", []], ["python", []]])];
const py = pythons.find(([c, a]) => run(c, [...a, "-c", plain]));
const word = py ? [py[0], ...py[1]].join(" ") : "";
line(!!py, false, py ? `Python ${run(py[0], [...py[1], "-c", plain])} (${word})` : "Python 3", t("Free, from python.org. To measure reference shorts and for the movement checks.", "Gratis, en python.org. Para medir Shorts de referencia y para las pruebas de movimiento."));
const made = py && py[0] === path.resolve(venv); // the project already has its own Python: only the packages are missing
if (py) line(!!run(py[0], [...py[1], "-c", probe]), false, "numpy + opencv-python", `${made ? "" : `${word} -m venv .venv\n         `}${venv} -m pip install numpy opencv-python`);
line(!!run("ffmpeg", ["-version"]), false, "FFmpeg", mac ? t("Free: brew install ffmpeg, or ffmpeg.org. To measure reference shorts and for the movement checks.", "Gratis: brew install ffmpeg, o ffmpeg.org. Para medir Shorts de referencia y para las pruebas de movimiento.") : t("Free: winget install Gyan.FFmpeg, or ffmpeg.org. To measure reference shorts and for the movement checks.", "Gratis: winget install Gyan.FFmpeg, o ffmpeg.org. Para medir Shorts de referencia y para las pruebas de movimiento."));

console.log(missing ? t(`\nNOT READY: ${missing} missing`, `\nAÚN NO: faltan ${missing}`) : later ? t(`\nREADY to start. ${later} for later: needed to measure reference shorts (step 1) and for the movement checks (step 5).`, `\nLISTO para empezar. Para luego: ${later}. Hace falta para medir Shorts de referencia (paso 1) y para las pruebas de movimiento (paso 5).`) : t("\nREADY", "\nLISTO"));
process.exit(missing ? 1 : 0);
