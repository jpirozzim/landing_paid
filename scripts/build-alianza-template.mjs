import { spawnSync } from "node:child_process";
import fs from "fs";
import os from "os";
import path from "path";

const source = path.resolve("public/presentaciones/gympulse.html");
const targetDir = path.resolve("presentation-templates");
const target = path.join(targetDir, "alianza-gimnasios.html");

let html = fs.readFileSync(source, "utf8");

const closeLogo = html.match(/<img\b[^>]*class="close-logo"[^>]*>/);
if (!closeLogo) throw new Error("No está el logo de cierre.");
html = html.replace(
  closeLogo[0],
  '<img class="close-logo" src="{{logo_url}}" alt="{{cliente}}">',
);

const tractionStart = html.indexOf(
  '<section class="slide cover cover-image-slide" data-title="Tracción GymPulse"',
);
const tractionEnd = html.indexOf("</section>", tractionStart);
if (tractionStart < 0 || tractionEnd < 0) {
  throw new Error("No se encontró el slide de tracción.");
}

const metricsSlide = `    <section class="slide statement" data-title="Tracción {{cliente}}" data-notes="Usar las métricas de {{cliente}} como prueba de tracción operacional.">
      <div class="silk silk-c"></div><div class="grain"></div>
      <div class="kicker">02 · Tracción</div>
      <h2>La tracción de {{cliente}}</h2>
      <div class="pain-grid">
        <article><b>{{metrica_1}}</b></article>
        <article><b>{{metrica_2}}</b></article>
        <article><b>{{metrica_3}}</b></article>
        <article><b>{{metrica_4}}</b></article>
      </div>
      <footer class="slide-footer"><span>Tracción pública de {{cliente}}.</span><span>03 / 12</span></footer>
    </section>`;

html =
  html.slice(0, tractionStart) +
  metricsSlide +
  html.slice(tractionEnd + "</section>".length);

function patchPortada(srcAttribute) {
  const prefix = 'src="data:image/png;base64,';
  if (!srcAttribute.startsWith(prefix) || !srcAttribute.endsWith('"')) {
    throw new Error("La portada no es un PNG embebido.");
  }
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "paid-cover-"));
  const input = path.join(dir, "in.png");
  const output = path.join(dir, "out.png");
  const metaPath = path.join(dir, "meta.json");
  fs.writeFileSync(input, Buffer.from(srcAttribute.slice(prefix.length, -1), "base64"));
  const attempts = [
    ["py", ["-3", "scripts/patch-cover-logo.py", input, output, metaPath]],
    ["python", ["scripts/patch-cover-logo.py", input, output, metaPath]],
  ];
  let detail = "";
  for (const [command, args] of attempts) {
    const result = spawnSync(command, args, { encoding: "utf8" });
    if (result.status === 0) {
      const meta = JSON.parse(fs.readFileSync(metaPath, "utf8"));
      const next = `${prefix}${fs.readFileSync(output).toString("base64")}"`;
      fs.rmSync(dir, { recursive: true, force: true });
      return { src: next, meta };
    }
    detail = result.stderr || result.stdout || result.error?.message || detail;
  }
  fs.rmSync(dir, { recursive: true, force: true });
  throw new Error(`No se pudo quitar el logo pintado de la portada. ${detail}`.trim());
}

const images = [];
html = html.replace(/src="data:image[^"]*"/g, (match) => {
  const token = `src="__PAID_IMG_${images.length}__"`;
  images.push(match);
  return token;
});

const styleMatch = html.match(/<style>[\s\S]*?<\/style>/);
if (!styleMatch) throw new Error("No se encontró el bloque style.");
const styleToken = "__PAID_STYLE__";
html = html.replace(styleMatch[0], styleToken);

const replacements = [
  [
    "<title>PAID × GymPulse · Alianza estratégica</title>",
    "<title>PAID × {{cliente}} · Alianza estratégica</title>",
  ],
  [
    '<meta name="description" content="Propuesta PAID × GymPulse para crear una capa estratégica de recuperación inteligente de membresías." />',
    '<meta name="description" content="Propuesta PAID × {{cliente}} para {{industria}}, con foco en {{dolor_principal}}." />',
  ],
  [
    "<h2>PAID no debería venderle una herramienta a GymPulse.<br><strong>Debería convertirse en una capa de GymPulse.</strong></h2>",
    "<h2>{{tesis}}</h2>",
  ],
  [
    "<h2><strong>GymPulse Recovery</strong><br>powered by PAID</h2>",
    "<h2><strong>{{nombre_alianza}}</strong></h2>",
  ],
  [
    'data-title="GymPulse Recovery by PAID"',
    'data-title="{{nombre_alianza}}"',
  ],
  [
    "Una capa premium para recuperar pagos fallidos de membresías, diseñada específicamente para gimnasios que operan dentro de GymPulse.",
    "Una capa premium para {{dolor_principal}}, diseñada para {{industria}}.",
  ],
  ["recuperación de membresías fallidas", "{{dolor_principal}}"],
  ["recuperación inteligente de membresías", "{{dolor_principal}}"],
  ["<b>Más valor percibido</b>", "<b>{{beneficio_1}}</b>"],
  ["<b>Nueva línea comercial</b>", "<b>{{beneficio_2}}</b>"],
  ["<b>Mayor retención</b>", "<b>{{beneficio_3}}</b>"],
  ["<b>Diferenciación</b>", "<b>{{beneficio_4}}</b>"],
  ["otros softwares de gestión", "{{industria}}"],
];

for (const [from, to] of replacements) {
  const count = html.split(from).length - 1;
  if (count < 1) {
    throw new Error(`No se encontró el texto a reemplazar: ${from.slice(0, 80)}`);
  }
  html = html.split(from).join(to);
}

const gymCount = html.split("GymPulse").length - 1;
html = html.split("GymPulse").join("{{cliente}}");

const portada = patchPortada(images[0]);
images[0] = portada.src;

html = html.replace(styleToken, styleMatch[0]);
html = html.replace(/src="__PAID_IMG_(\d+)__"/g, (_, index) => images[Number(index)]);

const cover = html.match(
  /(<section class="slide active cover cover-image-slide"[^>]*>\s*)(<img\b[^>]*class="cover-full-image"[^>]*>)(\s*<\/section>)/,
);
if (!cover) throw new Error("No se encontró la imagen de portada.");
html = html.replace(
  cover[0],
  `${cover[1]}<div class="cover-frame">${cover[2]}<img class="cover-client-logo" src="{{logo_url}}" alt="{{cliente}}"><span class="cover-client-name">{{cliente}}</span></div>${cover[3]}`,
);

const meta = portada.meta;
const left = ((meta.x / meta.imageWidth) * 100).toFixed(3);
const boxWidth = ((meta.width / meta.imageWidth) * 100).toFixed(3);
const top = "4.2";
const boxHeight = "19";
const titleLeft = ((meta.titleX / meta.imageWidth) * 100).toFixed(3);
const titleTop = ((meta.titleY / meta.imageHeight) * 100).toFixed(3);
const titleWidth = ((meta.titleWidth / meta.imageWidth) * 100).toFixed(3);
const titleHeight = ((meta.titleHeight / meta.imageHeight) * 100).toFixed(3);
const titleSize = ((96 / 108) * (meta.titleHeight / meta.imageHeight) * 100).toFixed(3);
const coverCss = `.cover-frame{position:relative;container-type:size;aspect-ratio:${meta.imageWidth}/${meta.imageHeight};width:min(100%,calc(100vh * ${meta.imageWidth} / ${meta.imageHeight}));margin:auto}.cover-frame .cover-full-image{position:absolute;inset:0;width:100%;height:100%;max-height:none;object-fit:fill}.cover-client-logo{position:absolute;z-index:2;object-fit:contain;object-position:left center;left:${left}%;top:${top}%;width:${boxWidth}%;height:${boxHeight}%}.cover-client-name{position:absolute;z-index:3;display:flex;align-items:center;overflow:hidden;color:#fff;font-family:"Plus Jakarta Sans",system-ui,sans-serif;font-weight:800;letter-spacing:-.04em;line-height:.9;white-space:nowrap;left:${titleLeft}%;top:${titleTop}%;width:${titleWidth}%;height:${titleHeight}%;font-size:${titleSize}cqh}@media (max-width:760px){.cover-frame{width:min(100%,calc((100dvh - 110px) * ${meta.imageWidth} / ${meta.imageHeight}));max-height:calc(100dvh - 110px)}}`;
if (!html.includes("</style>")) throw new Error("No se encontró el cierre de style.");
html = html.replace("</style>", `${coverCss}</style>`);

const required = [
  "{{cliente}}",
  "{{industria}}",
  "{{nombre_alianza}}",
  "{{dolor_principal}}",
  "{{tesis}}",
  "{{metrica_1}}",
  "{{metrica_2}}",
  "{{metrica_3}}",
  "{{metrica_4}}",
  "{{beneficio_1}}",
  "{{beneficio_2}}",
  "{{beneficio_3}}",
  "{{beneficio_4}}",
  "{{logo_url}}",
];

for (const token of required) {
  if (!html.includes(token)) throw new Error(`Falta el placeholder ${token}`);
}

const withoutStyle = html.replace(/<style>[\s\S]*?<\/style>/, "");
if (withoutStyle.includes("GymPulse")) {
  throw new Error("Quedó GymPulse fuera del CSS.");
}
if (withoutStyle.includes("src=\"data:image") === false && images.length > 0) {
  throw new Error("Se perdieron las imágenes.");
}

fs.mkdirSync(targetDir, { recursive: true });
fs.writeFileSync(target, html);
console.log(
  JSON.stringify({
    bytes: Buffer.byteLength(html),
    images: images.length,
    gympulseReplaced: gymCount,
  }),
);
