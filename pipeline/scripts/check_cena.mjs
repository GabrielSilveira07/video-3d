// Uso: node check_cena.mjs <arquivo.tsx> <composicao>
// Checks estáticos da cena. Saída: uma linha por check (OK/FALHA/AVISO). Código 1 se houver FALHA.
import fs from "node:fs";
import path from "node:path";

const [arquivo, comp] = process.argv.slice(2);
const raiz = path.resolve(path.dirname(new URL(import.meta.url).pathname), "../..");
const cfg = JSON.parse(fs.readFileSync(path.join(raiz, "pipeline/config.json"), "utf8"));
const src = fs.readFileSync(path.resolve(raiz, arquivo), "utf8");
const semComentarios = src.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\/\/.*$/gm, "");
const res = [];
const ok = (n, m = "") => res.push(["OK", n, m]);
const falha = (n, m) => res.push(["FALHA", n, m]);
const aviso = (n, m) => res.push(["AVISO", n, m]);

// Continuidade: primeira e última marca de expressão e de pose
const todas = (re) => [...semComentarios.matchAll(re)].map((m) => m[1]);
const expr = todas(/expressao:\s*"([^"]+)"/g);
const poses = todas(/\bpose:\s*"([^"]+)"/g);
const alvoE = cfg.continuidade.expressao, alvoP = cfg.continuidade.pose;
if (!expr.length) falha("continuidade-expressao", "nenhuma marca de expressão encontrada");
else if (expr[0] !== alvoE || expr.at(-1) !== alvoE) falha("continuidade-expressao", `começa "${expr[0]}", termina "${expr.at(-1)}" (esperado "${alvoE}")`);
else ok("continuidade-expressao", `${alvoE} → ${alvoE}`);
if (!poses.length) falha("continuidade-pose", "nenhuma marca de pose encontrada");
else if (poses[0] !== alvoP || poses.at(-1) !== alvoP) falha("continuidade-pose", `começa "${poses[0]}", termina "${poses.at(-1)}" (esperado "${alvoP}")`);
else ok("continuidade-pose", `${alvoP} → ${alvoP}`);

// Determinismo
if (/Math\.random|Date\.now|new Date\(|useFrame\(/.test(semComentarios)) falha("determinismo", "Math.random, Date ou useFrame na cena");
else ok("determinismo");

// Cores só da paleta
const hex = semComentarios.match(/["'`]#[0-9a-fA-F]{3,8}\b/g);
if (hex) falha("cores-paleta", `cor fixa na cena: ${[...new Set(hex)].join(" ")}`);
else ok("cores-paleta");

// Moldura 3D
if (!/<Cena3D\b/.test(semComentarios)) falha("cena3d", "a cena não usa <Cena3D>");
else ok("cena3d");

// Assets externos
if (/https?:\/\//.test(semComentarios)) falha("assets-locais", "URL externa na cena");
else ok("assets-locais");

// Registro no Root
const root = fs.readFileSync(path.join(raiz, "src/Root.tsx"), "utf8");
if (!root.includes(`"${comp}"`)) falha("registro-root", `composição ${comp} não registrada em src/Root.tsx`);
else ok("registro-root");

// Valores pendentes (null) — não bloqueia rascunho; o checks.sh decide no modo final
const pend = (semComentarios.match(/:\s*null\b|=\s*null\b/g) || []).length;
if (pend) aviso("valores-pendentes", `${pend} valor(es) null (aparecem "—")`);
else ok("valores-pendentes", "nenhum");

// Áudio ligado?
if (/COM_AUDIO\s*=\s*false/.test(semComentarios)) aviso("audio", "COM_AUDIO = false");

for (const [s, n, m] of res) console.log(`${s.padEnd(6)} ${n}${m ? ": " + m : ""}`);
process.exit(res.some((r) => r[0] === "FALHA") ? 1 : 0);
