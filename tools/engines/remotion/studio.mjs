// Remotion Studio for the Remotion templates (tools/templates/*/Composition.jsx), for previewing / tweaking.
//   node studio.mjs [port]      (root shortcut: remotion.cmd)
// Mirrors render.mjs: src/ + each Composition.jsx copied into .studio/src, one composition per template,
// sample scene props (edit them in Studio's props panel). Rendering still goes through render.mjs.
import { spawn } from "node:child_process";
import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const templates = join(here, "..", "..", "templates");
const out = join(here, ".studio", "src");
rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });
cpSync(join(here, "src"), out, { recursive: true });
rmSync(join(out, "Root.jsx"));

const names = readdirSync(templates).filter((n) => existsSync(join(templates, n, "Composition.jsx")));
if (!names.length) { console.error("no tools/templates/*/Composition.jsx found"); process.exit(1); }
names.forEach((n, i) => cpSync(join(templates, n, "Composition.jsx"), join(out, `T${i}.jsx`)));

const sample = { w: 1920, h: 1080, fps: 30, duration: 5, text: "Sample headline text", params: {}, captions: [] };
writeFileSync(join(out, "Root.jsx"), `import { Composition } from "remotion";
${names.map((_, i) => `import T${i} from "./T${i}";`).join("\n")}
const meta = ({ props }) => ({ durationInFrames: Math.max(1, Math.round(props.duration * props.fps)),
  fps: props.fps, width: props.w, height: props.h });
export const Root = () => (<>
${names.map((n, i) => `  <Composition id=${JSON.stringify(n.replace(/[^a-zA-Z0-9-]/g, "-"))} component={T${i}} width={1920} height={1080} fps={30}
    durationInFrames={150} defaultProps={${JSON.stringify(sample)}} calculateMetadata={meta} />`).join("\n")}
</>);
`);

const cli = join(here, "node_modules", "@remotion", "cli", "remotion-cli.js");
const args = [cli, "studio", join(out, "index.jsx"), ...(process.argv[2] ? ["--port", process.argv[2]] : [])];
spawn(process.execPath, args, { cwd: here, stdio: "inherit" }).on("exit", (c) => process.exit(c ?? 0));
