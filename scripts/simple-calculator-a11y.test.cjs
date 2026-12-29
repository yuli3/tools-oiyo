const { test } = require("node:test");
const assert = require("node:assert/strict");
const { createHash } = require("node:crypto");
const { resolve } = require("node:path");
const root = resolve(__dirname, "..");
const ts = require(root + "/node_modules/typescript");
const fs = require("node:fs");
for (const ext of [".ts", ".tsx"])
  require.extensions[ext] = (mod, file) =>
    mod._compile(
      ts.transpileModule(fs.readFileSync(file, "utf8"), {
        fileName: file,
        compilerOptions: {
          module: ts.ModuleKind.CommonJS,
          jsx: ts.JsxEmit.ReactJSX,
          target: ts.ScriptTarget.ES2022,
        },
      }).outputText,
      file,
    );
const React = require(root + "/node_modules/react");
const { renderToStaticMarkup } = require(
  root + "/node_modules/react-dom/server",
);
const C = require(root + "/src/components/tools/SimpleCalc.tsx").default;
const { SIMPLE_TOOLS, SIMPLE_LOCALES } = require(
  root + "/src/data/simple-calculators.ts",
);
const { initialCalc, pressKey } = require(root + "/src/lib/simple-calc.ts");
const seeds = {
  calculator: [["1", "2", "+", "3", "="].reduce(pressKey, initialCalc)],
  "split-bill": ["10001", 3],
  discount: ["12345", 30],
  "unit-price": ["3000", "500", "5000", "1000"],
  "percent-change": ["10000", "12300"],
  "exchange-rate": [
    { asOf: "2026-12-29", rates: { USD: 1400, EUR: 1500, JPY: 10, CNY: 200 } },
    false,
    "USD",
    false,
    "100",
  ],
  "days-left": ["2027-01-05", "2026-12-30"],
  age: ["1960-03-01", "2026-12-30"],
  "time-after": ["21:30", 8, 15],
  pills: ["31", 3, "2026-12-30"],
  bmi: [false, "170", "65", "", "", ""],
  interest: ["10000000", "3", 12],
  "card-installment": ["123456", 6, false],
  area: ["34", false],
  temperature: ["98.6", false, "f"],
};
function render(tool, locale, seeded = false) {
  const original = React.useState;
  let index = 0;
  // Fixed input states let server rendering compare result text without a browser or a clock dependency.
  React.useState = (initial) =>
    original(
      seeded && index < seeds[tool].length ? seeds[tool][index++] : initial,
    );
  try {
    return renderToStaticMarkup(React.createElement(C, { tool, locale }));
  } finally {
    React.useState = original;
  }
}
function result(html) {
  const answer = html.match(/<section\b[^>]*>([\s\S]*?)<button/)[1];
  return [...answer.matchAll(/<p\b[^>]*>([\s\S]*?)<\/p>/g)].map((m) => m[1]);
}

// 수정 전 b2b7ca0의 결과를 고정해 화면 손질이 계산에 영향을 주면 막아요.
const expected = require("./fixtures/simple-calculator-results.json");
const text = (html) =>
  html
    .replace(/<span aria-hidden="true">[\s\S]*?<\/span>/g, "")
    .replace(/<[^>]*>/g, "")
    .trim();
const attrs = (tag) =>
  Object.fromEntries(
    [...tag.matchAll(/([\w:-]+)="([^"]*)"/g)].map((m) => [m[1], m[2]]),
  );

for (const locale of SIMPLE_LOCALES)
  for (const tool of SIMPLE_TOOLS) {
    test(`${locale}/${tool}: named native controls and one named result announcement`, () => {
      for (const seeded of [false, true]) {
        const html = render(tool, locale, seeded);
        const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
        assert.equal(new Set(ids).size, ids.length, "IDs must be unique");
        const labels = new Map(
          [...html.matchAll(/<label\b([^>]*)>([\s\S]*?)<\/label>/g)].map(
            (m) => [attrs(m[1]).for, text(m[2])],
          ),
        );
        for (const m of html.matchAll(/<input\b[^>]*>/g)) {
          const a = attrs(m[0]);
          if (a.type === "checkbox") {
            assert.match(
              html,
              /<label\b[^>]*><input[^>]*type="checkbox"[^>]*\/>[\s\S]*?<span>[^<]+<\/span><\/label>/,
            );
          } else {
            assert.ok(labels.get(a.id), `Input ${a.id} needs a visible label`);
            assert.match(a.class, /min-h-16/);
          }
        }
        for (const m of html.matchAll(
          /<button\b([^>]*)>([\s\S]*?)<\/button>/g,
        )) {
          const a = attrs(m[1]);
          assert.equal(a.type, "button");
          assert.ok(a["aria-label"] || text(m[2]), "Every button needs a name");
          assert.match(a.class, /min-h-(14|16)/);
        }
        for (const m of html.matchAll(
          /<fieldset\b[^>]*>([\s\S]*?)<\/fieldset>/g,
        )) {
          assert.match(m[1], /<legend\b[^>]*>[^<]+<\/legend>/);
        }
        for (const m of html.matchAll(/aria-labelledby="([^"]+)"/g)) {
          for (const id of m[1].split(" "))
            assert.ok(ids.includes(id), `Missing label ${id}`);
        }
        assert.equal([...html.matchAll(/role="status"/g)].length, 1);
        assert.match(
          html,
          /role="status" aria-label="[^"]+" aria-live="polite" aria-atomic="true"/,
        );
        assert.doesNotMatch(
          html,
          /tabindex="[1-9]|role="(?:application|grid)"/,
        );
        if (tool === "calculator")
          assert.match(html, /<output aria-label="[^"]+" aria-live="off"/);
        if (seeded)
          assert.deepEqual(
            result(html),
            expected[`${locale}/${tool}`],
            "Result must match the pre-change input fixture",
          );
      }
    });
  }

test("calculation engines remain byte-for-byte unchanged from the task baseline", () => {
  const hashes = {
    "src/lib/simple-calc.ts":
      "9e0c822ea96b0b22ab75219783d97546e60008f67e48d9d3606a57f4d429c75d",
    "src/lib/bill-split.ts":
      "74c13872667c4f8cf35370becdfb35cff9052af14146769b1de5aeaf08fceacf",
  };
  for (const [file, hash] of Object.entries(hashes))
    assert.equal(
      createHash("sha256")
        .update(fs.readFileSync(resolve(root, file)))
        .digest("hex"),
      hash,
      file,
    );
});

test("simple palette meets AA text, control boundary and focus contrast", () => {
  const css = fs.readFileSync(resolve(root, "src/styles/global.css"), "utf8");
  const palette = Object.fromEntries(
    [...css.matchAll(/--color-([\w-]+):\s*(#[0-9a-f]{6});/gi)].map((m) => [
      m[1],
      m[2],
    ]),
  );
  const { contrast } = require(resolve(root, "src/lib/color-math.ts"));
  for (const bg of ["background", "card", "muted"]) {
    for (const fg of ["foreground", "muted-foreground", "primary"]) {
      assert.ok(contrast(palette[fg], palette[bg]) >= 4.5, `${fg}/${bg} text`);
    }
    assert.ok(contrast(palette["primary"], palette[bg]) >= 3, `control/${bg}`);
    assert.ok(
      contrast(palette["primary-strong"], palette[bg]) >= 3,
      `focus/${bg}`,
    );
  }
  assert.ok(contrast(palette["primary-foreground"], palette.primary) >= 4.5);
  const scoped = fs.readFileSync(
    resolve(root, "src/styles/simple-calculators.css"),
    "utf8",
  );
  assert.match(
    scoped,
    /\[data-simple-shell\] :where\(button, input, a\.border-2\)\s*{\s*border-color: var\(--color-primary\)/,
  );
  assert.match(
    scoped,
    /:focus-visible\s*{\s*outline: 3px solid var\(--color-primary-strong\);\s*outline-offset: 4px/,
  );
  assert.match(scoped, /overflow-wrap: anywhere/);
  assert.match(scoped, /min-width: 0/);
  assert.match(scoped, /white-space: normal/);
});

test("shell keeps a stable named size toggle and native document order", () => {
  const shell = fs.readFileSync(
    resolve(root, "src/components/SimpleShell.astro"),
    "utf8",
  );
  assert.match(shell, /import '..\/styles\/simple-calculators.css'/);
  assert.match(shell, /data-simple-size aria-pressed="false" class="min-h-14/);
  assert.match(shell, /<span aria-hidden="true">🔍 <\/span>\{ui.bigger\}/);
  assert.match(shell, /setAttribute\('aria-pressed', String\(on\)\)/);
  assert.doesNotMatch(shell, /tabindex=|data-label-normal/);
  assert.ok(shell.indexOf("<slot />") < shell.indexOf("<nav "));
  const component = fs.readFileSync(
    resolve(root, "src/components/tools/SimpleCalc.tsx"),
    "utf8",
  );
  assert.match(component, /e.key === 'Enter' \|\| e.key === ' '/);
  assert.match(component, /t\?\.tagName === 'BUTTON'\) return/);
  assert.match(component, /value === o \? '✓ ' : ''/);
});
