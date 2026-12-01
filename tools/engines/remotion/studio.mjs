// Remotion Studio for the Remotion templates (tools/templates/*/Composition.jsx), for previewing / tweaking.
//   node studio.mjs [port] [--project <folder>]      (root shortcut: remotion.cmd)
// Also shows one project's rendered videos (default: the newest under projects/), each scene a named block
// on the timeline (from <fmt>/work/scenes.json). Its scenes are HyperFrames code, so the MP4s are shown, not re-rendered.
// Mirrors render.mjs: src/ + each Composition.jsx copied into .studio/src, one composition per template,
// sample scene props (edit them in Studio's props panel). Rendering still goes through render.mjs.
import { execFileSync, spawn } from "node:child_process";
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { basename, dirname, join, relative, resolve } from "node:path";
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

const argv = process.argv.slice(2);
const port = argv.find((a) => /^\d+$/.test(a));
const pi = argv.indexOf("--project");

// newest project = the folder whose <fmt>/output holds the newest mp4
const mp4s = (proj) => readdirSync(proj).flatMap((fmt) => {
  const o = join(proj, fmt, "output");
  return existsSync(o) ? readdirSync(o).filter((f) => f.endsWith(".mp4")).map((f) => join(o, f)) : [];
});
function newestProject(root) {
  let best = null, bt = 0;
  const walk = (d, depth) => { for (const n of readdirSync(d)) {
    const p = join(d, n); if (!statSync(p).isDirectory()) continue;
    for (const f of mp4s(p)) { const t = statSync(f).mtimeMs; if (t > bt) { bt = t; best = p; } }
    if (depth < 2) walk(p, depth + 1);
  } };
  walk(root, 1);
  return best;
}
const project = pi >= 0 ? resolve(argv[pi + 1]) : newestProject(join(here, "..", "..", "..", "projects"));

const id = (s) => s.replace(/[^a-zA-Z0-9-]+/g, "-").replace(/^-|-$/g, "");
const videos = [];
if (project) {
  const all = mp4s(project), finals = all.filter((f) => basename(f).startsWith("final"));
  for (const f of finals.length ? finals : all) {
    const [w, h, rate, dur] = execFileSync("ffprobe", ["-v", "error", "-select_streams", "v:0", "-show_entries",
      "stream=width,height,r_frame_rate:format=duration", "-of", "csv=p=0:s=,", f]).toString().trim().split(/[,\s]+/);
    const [a, b] = rate.split("/").map(Number), fps = a / (b || 1);
    const sj = join(dirname(dirname(f)), "work", "scenes.json");
    const scenes = existsSync(sj) ? JSON.parse(readFileSync(sj, "utf-8")).scenes.map((s) => ({
      name: `Scene ${s.id}`,  // scenes.json holds the last run's queries, so no names that may belong to another version
      from: Math.round(s.start * fps), dur: Math.max(1, Math.round((s.end - s.start) * fps)) })) : [];
    videos.push({ id: id(`${basename(project)}-${basename(dirname(dirname(f)))}-${basename(f, ".mp4")}`),
      w: +w, h: +h, fps, frames: Math.max(1, Math.round(+dur * fps)),
      src: relative(project, f).split("\\").join("/"), scenes });
  }
  console.log(`project: ${project} (${videos.length} videos)`);
}
// one file per video, each scene on its own JSX line (Studio folds Sequences from one source line into "+N")
videos.forEach((v, i) => writeFileSync(join(out, `V${i}.jsx`), `import { AbsoluteFill, OffthreadVideo, Sequence, staticFile } from "remotion";
export default () => (<AbsoluteFill style={{ background: "#000" }}>
  <OffthreadVideo src={staticFile(${JSON.stringify(v.src)})} />
${v.scenes.map((c) => `  <Sequence name=${JSON.stringify(c.name)} from={${c.from}} durationInFrames={${c.dur}} layout="none"><></></Sequence>`).join("\n")}
</AbsoluteFill>);
`));

const sample = { w: 1920, h: 1080, fps: 30, duration: 5, text: "Sample headline text", params: {}, captions: [] };
writeFileSync(join(out, "Root.jsx"), `import { Composition, Folder } from "remotion";
${videos.map((_, i) => `import V${i} from "./V${i}";`).join("\n")}
${names.map((_, i) => `import T${i} from "./T${i}";`).join("\n")}
const meta = ({ props }) => ({ durationInFrames: Math.max(1, Math.round(props.duration * props.fps)),
  fps: props.fps, width: props.w, height: props.h });
export const Root = () => (<>
  <Folder name="project">
${videos.map((v, i) => `    <Composition id=${JSON.stringify(v.id)} component={V${i}} width={${v.w}} height={${v.h}} fps={${v.fps}}
      durationInFrames={${v.frames}} />`).join("\n")}
  </Folder>
  <Folder name="templates">
${names.map((n, i) => `    <Composition id=${JSON.stringify(id(n))} component={T${i}} width={1920} height={1080} fps={30}
      durationInFrames={150} defaultProps={${JSON.stringify(sample)}} calculateMetadata={meta} />`).join("\n")}
  </Folder>
</>);
`);

const cli = join(here, "node_modules", "@remotion", "cli", "remotion-cli.js");
const args = [cli, "studio", join(out, "index.jsx"), ...(port ? ["--port", port] : []),
              ...(project ? ["--public-dir", project] : [])];
spawn(process.execPath, args, { cwd: here, stdio: "inherit" }).on("exit", (c) => process.exit(c ?? 0));
