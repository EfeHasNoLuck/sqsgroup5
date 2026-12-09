// Kalite ölçümü: kapsam (node --test) + McCabe CCN (lizard) -> docs/test/OLCUM.md
// Kullanım: npm run quality   (gereksinim: Node >= 20, Python + `pip install lizard`)
// Eşik aşılırsa çıkış kodu 1 olur. "## Yorum" bölümü elle yazılır; yeniden üretimde korunur.
import { spawnSync } from "node:child_process";
import { existsSync, readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const OUT = join(ROOT, "docs", "test", "OLCUM.md");
const MIN_COVERAGE = 90;
const MAX_CCN = 10;
const SCOPES = ["public/src/domain", "functions"];

const run = (cmd, args) =>
  spawnSync(cmd, args, { cwd: ROOT, encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });

// 1) Testler + kapsam
const t = run(process.execPath, ["--test", "--experimental-test-coverage", "tests/*.test.js"]);
const out = (t.stdout || "") + (t.stderr || "");
if (t.status !== 0) {
  console.error(out);
  console.error("\nKALITE: testler geçmedi; ölçüm üretilmedi.");
  process.exit(1);
}
const summary = (name) => Number((out.match(new RegExp(`^# ${name} ([0-9]+)`, "m")) || [])[1] || 0);
const tests = { total: summary("tests"), pass: summary("pass") };

// Kapsam tablosu girintili bir ağaçtır; girintiden tam yolu kurarız.
const modules = [];
const stack = [];
for (const raw of out.split(/\r?\n/)) {
  const m = raw.match(/^# ( *)(\S[^|]*?)\s*\|\s*([\d.]*)\s*\|\s*([\d.]*)\s*\|\s*([\d.]*)\s*\|/);
  if (!m || m[2] === "file" || m[2] === "all files") continue;
  const depth = m[1].length;
  stack.length = depth;
  stack[depth] = m[2];
  if (m[3] === "") continue; // dizin satırı
  const path = stack.join("/");
  if (SCOPES.some((s) => path.startsWith(s + "/"))) {
    modules.push({ path, line: Number(m[3]), branch: Number(m[4]) });
  }
}

// 2) McCabe (lizard)
const scopes = SCOPES.filter((s) => existsSync(join(ROOT, s)));
let lz;
for (const [cmd, pre] of [["python", ["-m"]], ["python3", ["-m"]], ["py", ["-m"]], ["lizard", []]]) {
  const r = run(cmd, [...pre, "lizard", "-l", "javascript", "--csv", ...scopes]);
  if (!r.error && r.status === 0 && r.stdout.trim()) { lz = r; break; }
}
if (!lz) {
  console.error("HATA: lizard bulunamadı. McCabe ölçümü için Python ve lizard gerekir:\n  pip install lizard\nKurduktan sonra tekrar: npm run quality");
  process.exit(2);
}
// CSV: NLOC,CCN,token,PARAM,length,"location","file","function","long_name",start,end
const funcs = lz.stdout.trim().split(/\r?\n/).map((l) => {
  const c = l.match(/^(\d+),(\d+),\d+,\d+,\d+,"[^"]*","([^"]*)","([^"]*)","[^"]*",(\d+),/);
  return c && { file: c[3].replaceAll("\\", "/").replace(/^.*?(public\/|functions\/)/, "$1"), name: c[4] === "(anonymous)" ? `(anonim, satır ${c[5]})` : c[4], ccn: Number(c[2]) };
}).filter(Boolean).sort((a, b) => b.ccn - a.ccn || a.file.localeCompare(b.file));

// 3) Rapor
const bad = (v) => v < MIN_COVERAGE;
const cell = (v, flag) => (flag ? `**${v.toFixed(2)} ⚠**` : v.toFixed(2));
const covFail = modules.filter((m) => bad(m.line) || bad(m.branch));
const ccnFail = funcs.filter((f) => f.ccn > MAX_CCN);

let prev = "";
if (existsSync(OUT)) {
  const old = readFileSync(OUT, "utf8");
  const i = old.indexOf("\n## Yorum");
  if (i >= 0) prev = old.slice(i);
}

const md = [
  "# Kalite ölçümü (otomatik üretilir: `npm run quality`)",
  "",
  `Testler: ${tests.pass}/${tests.total} geçti. Eşikler: satır ve dal kapsamı >= %${MIN_COVERAGE}, McCabe CCN <= ${MAX_CCN}. Aşanlar **kalın** ve ⚠ ile işaretlidir.`,
  "",
  "## Kapsam (modül başına)",
  "",
  "| Modül | Satır % | Dal % |",
  "| --- | ---: | ---: |",
  ...modules.map((m) => `| ${m.path} | ${cell(m.line, bad(m.line))} | ${cell(m.branch, bad(m.branch))} |`),
  "",
  `## McCabe CCN (fonksiyon başına, ${funcs.length} fonksiyon)`,
  "",
  "| Modül | Fonksiyon | CCN |",
  "| --- | --- | ---: |",
  ...funcs.map((f) => `| ${f.file} | ${f.name} | ${f.ccn > MAX_CCN ? `**${f.ccn} ⚠**` : f.ccn} |`),
  "",
  "## Eşik aşımları",
  "",
  covFail.length + ccnFail.length === 0
    ? "Yok."
    : [
        ...covFail.map((m) => `- Kapsam: ${m.path} (satır ${m.line}, dal ${m.branch})`),
        ...ccnFail.map((f) => `- CCN: ${f.file} ${f.name} (${f.ccn})`),
      ].join("\n"),
  "",
].join("\n") + (prev ? prev : "");

mkdirSync(dirname(OUT), { recursive: true });
writeFileSync(OUT, md);
console.log(`docs/test/OLCUM.md yazıldı. Kapsam aşımı: ${covFail.length}, CCN aşımı: ${ccnFail.length}`);
for (const m of covFail) console.log(`  kapsam  ${m.path}  satır ${m.line}  dal ${m.branch}`);
for (const f of ccnFail) console.log(`  ccn     ${f.file}  ${f.name}  ${f.ccn}`);
process.exit(covFail.length + ccnFail.length ? 1 : 0);
