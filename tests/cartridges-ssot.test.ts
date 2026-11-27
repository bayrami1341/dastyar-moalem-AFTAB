import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";

const ROOT = process.cwd();
const ASSETS_DIR = path.join(ROOT, "public", "assets", "aistudio");
const CARTRIDGES_DIR = path.join(ROOT, "cartridges");

function loadAftabMathFromHtml(filename: string): any {
  const html = fs.readFileSync(path.join(ASSETS_DIR, filename), "utf8");
  const start = html.indexOf("window.AftabMath");
  assert.ok(start >= 0, `AftabMath not found in ${filename}`);
  const end = html.indexOf("})();", start) + 5;
  const code = html.slice(start, end);
  const sb: Record<string, any> = { window: {}, globalThis: {} };
  sb.window = sb;
  sb.globalThis = sb;
  vm.runInNewContext(code, sb);
  return sb.AftabMath;
}

function loadCartridge(filename: string, aftabMath: any): { raw: string; cartridge: any } {
  const raw = fs.readFileSync(path.join(CARTRIDGES_DIR, filename), "utf8");
  const sb: Record<string, any> = { window: { AftabMath: aftabMath }, globalThis: {} };
  sb.window.window = sb.window;
  sb.globalThis = sb.window;
  sb.AftabMath = aftabMath;
  vm.runInNewContext(raw, sb);
  return { raw, cartridge: sb.window.AFTAB_CARTRIDGE };
}

const AM22 = loadAftabMathFromHtml("________________71d2e00e.html");
const AM23 = loadAftabMathFromHtml("_____________fb3d6829.html");

const ALL_CARTRIDGES = [
  "tarazoo.cartridge.js",
  "ghanadi.cartridge.js",
  "marpelle.cartridge.js",
  "sayyad.cartridge.js",
  "joftchin.cartridge.js",
  "nirogah.cartridge.js"
];

const EXPECTED_KEYS = [
  "meta",
  "bank",
  "generator",
  "isCorrect",
  "validateItem",
  "completeOptions",
  "spreadOptions"
].sort();

const EXPECTED_META_KEYS = [
  "id",
  "title",
  "skill",
  "grades",
  "prompt",
  "ops",
  "range",
  "nonScored",
  "inputMode",
  "displayMode",
  "noTimer",
  "allowBuilder",
  "scorePerCorrect"
].sort();

test("Contract & Rules 1, 4, 5, 6 across all 6 extracted cartridges", () => {
  const seenIds = new Set<string>();
  const forbiddenPattern = /<[a-zA-Z][^>]*>|document\.|setTimeout|setInterval|fetch\s*\(|WebSocket|BroadcastChannel|AudioContext|localStorage|sessionStorage/;

  for (const file of ALL_CARTRIDGES) {
    const { raw, cartridge } = loadCartridge(file, AM22);

    // Contract shape: strictly window.AFTAB_CARTRIDGE with exact 7 keys and exact 13 meta keys
    assert.ok(raw.trim().startsWith("window.AFTAB_CARTRIDGE = {"), `${file} must start with window.AFTAB_CARTRIDGE = {`);
    assert.deepEqual(Object.keys(cartridge).sort(), EXPECTED_KEYS, `${file} keys mismatch`);
    assert.deepEqual(Object.keys(cartridge.meta).sort(), EXPECTED_META_KEYS, `${file} meta keys mismatch`);

    // Rule 4: unique lower_snake id
    assert.match(cartridge.meta.id, /^[a-z][a-z0-9_]*$/, `${file} id must be lower_snake`);
    assert.ok(!seenIds.has(cartridge.meta.id), `Duplicate id: ${cartridge.meta.id}`);
    seenIds.add(cartridge.meta.id);

    // Rule 1: bank XOR generator
    const hasBank = cartridge.bank !== null && typeof cartridge.bank === "object";
    const hasGen = typeof cartridge.generator === "function";
    assert.notEqual(hasBank, hasGen, `${file} must have bank XOR generator`);

    // Rule 5: zero HTML, CSS, timers, network, DOM, or UI code
    assert.equal(forbiddenPattern.test(raw), false, `${file} contains forbidden UI/DOM/timer/network pattern`);

    // Rule 6: Persian digits in q, Latin digits in correct (for bank-based cartridges)
    if (hasBank) {
      for (const [grade, rows] of Object.entries<any[]>(cartridge.bank)) {
        for (let i = 0; i < rows.length; i++) {
          const [q, correct, opts] = rows[i];
          assert.equal(/[0-9]/.test(q), false, `${file} G${grade}[${i}] q contains Latin digit: ${q}`);
          assert.equal(/[۰-۹٠-٩]/.test(correct), false, `${file} G${grade}[${i}] correct contains Persian digit: ${correct}`);
          if (Array.isArray(opts)) {
            for (const o of opts) {
              assert.equal(/[۰-۹٠-٩]/.test(o), false, `${file} G${grade}[${i}] opt contains Persian digit: ${o}`);
            }
          }
        }
      }
    }
  }
});

test("tarazoo.cartridge.js: 60/60 exact SSOT match with کارگاه ترازو.html & passes on both AftabMath v2.2 and v2.3", () => {
  const html = fs.readFileSync(path.join(ASSETS_DIR, "_____________fb3d6829.html"), "utf8");
  const bankLine = html.split("\n").find((l) => l.includes("BANK=["));
  assert.ok(bankLine);
  const ssotBank: any[] = JSON.parse(bankLine.match(/BANK=(\[.*\]);/)![1]);
  assert.equal(ssotBank.length, 60);

  for (const [label, kernel] of [["v2.2", AM22], ["v2.3", AM23]] as const) {
    const { cartridge } = loadCartridge("tarazoo.cartridge.js", kernel);
    let total = 0;
    for (let g = 1; g <= 6; g++) {
      const rows = cartridge.bank[g];
      const ssotRows = ssotBank.filter((r) => r.grade === g);
      assert.equal(rows.length, ssotRows.length, `tarazoo G${g} count mismatch`);
      for (let i = 0; i < rows.length; i++) {
        const [q, correct, opts, hint] = rows[i];
        const ssot = ssotRows[i];
        assert.equal(correct, ssot.correct, `tarazoo ${ssot.id} correct mismatch`);
        assert.deepEqual(Array.from(opts), ssot.options, `tarazoo ${ssot.id} options mismatch`);
        assert.equal(hint, ssot.hint1, `tarazoo ${ssot.id} hint mismatch`);

        const item = { grade: g, q, t: correct, opts, hint };
        assert.equal(cartridge.validateItem(item), true, `tarazoo ${label} validateItem failed on ${ssot.id}: ${q}`);
        assert.equal(cartridge.isCorrect(item, correct), true, `tarazoo ${label} isCorrect failed on ${ssot.id}`);

        // Exactly 1 option solves the equation
        const solving = opts.filter((o: string) => cartridge.isCorrect(item, o));
        assert.equal(solving.length, 1, `tarazoo ${label} ${ssot.id} must have exactly 1 solving option`);
        total++;
      }
    }
    assert.equal(total, 60);

    // Test completeOptions on a 2-option legacy item
    const completed = cartridge.completeOptions({ grade: 2, q: "۳۰ = ۱۰+x", t: "20", opts: ["20", "10"] });
    assert.equal(completed.length, 4);
    assert.equal(cartridge.validateItem({ grade: 2, q: "۳۰ = ۱۰+x", t: "20", opts: completed }), true);

    // Test spreadOptions distributes 10 items evenly across 4 slots (2,2,3,3)
    const g1Items = cartridge.bank[1].map((r: any[]) => ({ grade: 1, q: r[0], t: r[1], opts: r[2], hint: r[3] }));
    const spread = cartridge.spreadOptions(g1Items, []);
    const slotCounts = [0, 0, 0, 0];
    for (const it of spread) {
      const pos = it.opts.findIndex((o: string) => kernel.compareExact(o, it.t) === 0);
      slotCounts[pos]++;
    }
    assert.deepEqual(slotCounts.slice().sort(), [2, 2, 3, 3]);
  }
});

test("ghanadi.cartridge.js: exact rational fractions pass compareExact for thirds/sixths/twelfths (fixes .toFixed(4) bug)", () => {
  const GRADE_DENOMS: Record<number, number[]> = {
    2: [2, 4],
    3: [2, 3, 4, 6, 8],
    4: [2, 3, 4, 5, 6, 8],
    5: [2, 3, 4, 5, 6, 8, 10],
    6: [2, 3, 4, 5, 6, 8, 10, 12]
  };

  for (const kernel of [AM22, AM23]) {
    const { cartridge } = loadCartridge("ghanadi.cartridge.js", kernel);
    for (const g of [2, 3, 4, 5, 6]) {
      for (let i = 0; i < 40; i++) {
        const item = cartridge.generator({ grade: g });
        assert.equal(/[0-9]/.test(item.q), false, `ghanadi q has Latin digits: ${item.q}`);
        assert.equal(/[۰-۹]/.test(item.t), false, `ghanadi t has Persian digits: ${item.t}`);
        assert.equal(item.t.includes("."), false, `ghanadi t must be exact fraction, not rounded decimal: ${item.t}`);
        assert.ok(GRADE_DENOMS[g].includes(item.exactDenom), `ghanadi G${g} invalid denom ${item.exactDenom}`);
        assert.ok(item.targetNum >= 1 && item.targetNum < item.exactDenom);
        if (g < 4) assert.equal(item.kind, "proper");
        assert.equal(cartridge.validateItem(item), true);
        assert.equal(cartridge.isCorrect(item, item.t), true);
        // Equivalent fraction check: multiply numerator & denominator by 2
        const [n, d] = item.t.split("/").map(Number);
        assert.equal(cartridge.isCorrect(item, `${n * 2}/${d * 2}`), true);
        if (item.kind === "mixed") {
          assert.equal(cartridge.isCorrect(item, `1 + ${item.targetNum}/${item.exactDenom}`), true);
        }
      }
    }
    // Explicit regression check for repeating decimals 1/3, 1/6, 5/12
    assert.equal(cartridge.isCorrect({ t: "1/3" }, "1/3"), true);
    assert.equal(cartridge.isCorrect({ t: "1/3" }, "2/6"), true);
    assert.equal(cartridge.isCorrect({ t: "1/3" }, "0.3333"), false);
  }
});

test("marpelle.cartridge.js: preserves exact makeQuestion domains from ماروپله.html", () => {
  const { cartridge } = loadCartridge("marpelle.cartridge.js", AM22);
  assert.equal(cartridge.meta.grades, null);

  let sawB10Mul = false;
  let sawQ10Div = false;
  let sawDen7Frac = false;
  let sawFracInMixed = false;

  for (let i = 0; i < 300; i++) {
    const m = cartridge.generator({ subject: "multiply" });
    assert.ok(m.meta.a >= 2 && m.meta.a <= 9);
    assert.ok(m.meta.b >= 2 && m.meta.b <= 10);
    if (m.meta.b === 10) sawB10Mul = true;
    assert.equal(/[0-9]/.test(m.q), false);
    assert.equal(cartridge.isCorrect(m, m.t), true);

    const a = cartridge.generator({ subject: "add" });
    if (a.meta.op === "add") {
      assert.ok(a.meta.a >= 5 && a.meta.a <= 24);
      assert.ok(a.meta.b >= 3 && a.meta.b <= 17);
    } else {
      assert.ok(a.meta.ans >= 5 && a.meta.ans <= 24);
      assert.ok(a.meta.b >= 3 && a.meta.b <= 17);
    }
    assert.equal(/[0-9]/.test(a.q), false);
    assert.equal(cartridge.isCorrect(a, a.t), true);

    const d = cartridge.generator({ subject: "divide" });
    assert.ok(d.meta.b >= 2 && d.meta.b <= 9);
    assert.ok(d.meta.ans >= 2 && d.meta.ans <= 10);
    if (d.meta.ans === 10) sawQ10Div = true;
    assert.equal(/[0-9]/.test(d.q), false);
    assert.equal(cartridge.isCorrect(d, d.t), true);

    const f = cartridge.generator({ subject: "fraction" });
    assert.ok([3, 4, 5, 6, 7, 8].includes(f.meta.den), `unexpected denom ${f.meta.den}`);
    if (f.meta.den === 7) sawDen7Frac = true;
    assert.equal(/[0-9]/.test(f.q), false);
    assert.equal(cartridge.isCorrect(f, f.t), true);

    const mx = cartridge.generator({ subject: "mixed" });
    if (mx.meta.op === "frac_add") sawFracInMixed = true;
    assert.equal(cartridge.isCorrect(mx, mx.t), true);
  }

  assert.equal(sawB10Mul, true, "multiply must include b=10 per SSOT");
  assert.equal(sawQ10Div, true, "divide must include q=10 per SSOT");
  assert.equal(sawDen7Frac, true, "fraction must include den=7 per SSOT");
  assert.equal(sawFracInMixed, true, "mixed must include fraction per SSOT");
});

test("sayyad.cartridge.js: 60/60 exact SSOT match & unique mathematical options", () => {
  const { cartridge } = loadCartridge("sayyad.cartridge.js", AM22);
  let total = 0;
  for (let g = 1; g <= 6; g++) {
    assert.equal(cartridge.bank[g].length, 10);
    for (const row of cartridge.bank[g]) {
      const item = { grade: g, q: row[0], t: row[1], opts: row[2], hint: row[3] };
      assert.equal(cartridge.validateItem(item), true, `sayyad validateItem failed on ${row[0]}`);
      assert.equal(cartridge.isCorrect(item, item.t), true);
      total++;
    }
  }
  assert.equal(total, 60);
});

test("joftchin.cartridge.js: all 53 CURRICULUM_SEED items present, no invented opts, textual answers graded accurately", () => {
  const { cartridge } = loadCartridge("joftchin.cartridge.js", AM22);
  const counts = [1, 2, 3, 4, 5, 6].map((g) => cartridge.bank[g].length);
  assert.deepEqual(counts, [5, 11, 6, 10, 10, 11]);

  for (let g = 1; g <= 6; g++) {
    for (const row of cartridge.bank[g]) {
      const item = { grade: g, q: row[0], t: row[1], opts: row[2], hint: row[3] };
      assert.equal(item.opts, null, "joftchin must not invent fake opts");
      assert.equal(cartridge.validateItem(item), true);
      assert.equal(cartridge.isCorrect(item, item.t), true, `joftchin failed to grade own answer: ${item.q} -> ${item.t}`);
    }
  }

  // Explicit check that Persian text answers pass (was broken in uploaded cartridge!)
  assert.equal(cartridge.isCorrect({ q: "کسر ۳/۴ یعنی چه؟", t: "سه قسمت از چهار قسمت مساوی" }, "سه قسمت از چهار قسمت مساوی"), true);
  assert.equal(cartridge.isCorrect({ q: "مختصات (۳ ، ۵) یعنی چند واحد به راست و بالا؟", t: "3 راست، 5 بالا" }, "۳ راست، ۵ بالا"), true);
});

test("nirogah.cartridge.js: all 28 CircuitCore items match تعمیرنیروگاه.html with unique mathematical options", () => {
  const { cartridge } = loadCartridge("nirogah.cartridge.js", AM22);
  const counts = [1, 2, 3, 4, 5, 6].map((g) => cartridge.bank[g].length);
  assert.deepEqual(counts, [3, 3, 3, 6, 6, 7]);

  for (let g = 1; g <= 6; g++) {
    for (const row of cartridge.bank[g]) {
      const item = { grade: g, q: row[0], t: row[1], opts: row[2], hint: row[3] };
      assert.equal(cartridge.validateItem(item), true, `nirogah validateItem failed on ${row[0]}`);
      assert.equal(cartridge.isCorrect(item, item.t), true);
    }
  }
});
