import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import ts from "typescript";
import { createRequire } from "node:module";
const mod = { exports: {} };
new Function(
  "require",
  "module",
  "exports",
  ts.transpileModule(readFileSync("src/builder/templates/BotanicalScroll.ts", "utf8"), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  }).outputText,
)(createRequire(import.meta.url), mod, mod.exports);
const { createBotanicalScroll } = mod.exports;
function surface(round = false) {
  let position = 0,
    limit = 4000,
    time = 0,
    sequence = 0,
    reduced = false;
  const pending = new Map(),
    history = [];
  const scroll = createBotanicalScroll({
    read: () => position,
    write: (top) => {
      position = round ? Math.round(top) : top;
      history.push(top);
    },
    limit: () => limit,
    reduced: () => reduced,
    frame: (fn) => {
      const id = ++sequence;
      pending.set(id, fn);
      return id;
    },
    cancelFrame: (id) => pending.delete(id),
    now: () => time,
  });
  const tick = (ms = 16) => {
    time += ms;
    const callbacks = [...pending.values()];
    pending.clear();
    callbacks.forEach((fn) => fn(time));
  };
  const settle = () => {
    let iterations = 0;
    while (pending.size && iterations++ < 250) tick();
    assert.equal(pending.size, 0);
  };
  return {
    scroll,
    tick,
    settle,
    history,
    position: () => position,
    limit: (value) => (limit = value),
    reduced: (value) => (reduced = value),
  };
}
test("wheel input eases toward accumulated destination and stops exactly within page bounds", () => {
  const s = surface();
  assert.equal(s.scroll.nudge(300), true);
  s.tick();
  assert.ok(s.position() > 0 && s.position() < 300);
  const before = s.position();
  s.scroll.nudge(200);
  assert.equal(s.position(), before);
  s.settle();
  assert.equal(s.position(), 500);
  s.scroll.nudge(10000);
  s.settle();
  assert.equal(s.position(), 4000);
  assert.equal(s.scroll.nudge(100), false);
});
test("direction reversal responds immediately and explicit cancellation leaves no lingering motion", () => {
  const s = surface();
  s.scroll.nudge(500);
  s.tick(32);
  s.tick(32);
  const before = s.position();
  s.scroll.nudge(-100);
  s.tick();
  assert.ok(s.position() < before);
  s.scroll.cancel();
  const stopped = s.position();
  s.tick(500);
  assert.equal(s.position(), stopped);
});
test("a new navigation replaces the previous one and wheel input can interrupt it", () => {
  const s = surface();
  s.scroll.to(3000);
  s.tick(200);
  assert.ok(s.position() > 0 && s.position() < 3000);
  s.scroll.to(1500);
  s.settle();
  assert.equal(s.position(), 1500);
  s.scroll.to(3500);
  s.tick(100);
  const before = s.position();
  s.scroll.nudge(-200);
  s.settle();
  assert.ok(Math.abs(s.position() - (before - 200)) < 0.01);
});
test("reduced motion uses direct navigation and returns wheel input to the browser", () => {
  const s = surface();
  s.reduced(true);
  assert.equal(s.scroll.nudge(300), false);
  s.scroll.to(2000);
  assert.equal(s.position(), 2000);
  s.tick(500);
  assert.equal(s.position(), 2000);
});
test("content shrinking during motion cannot move beyond the new scroll limit", () => {
  const s = surface();
  s.scroll.nudge(2000);
  s.tick();
  s.limit(100);
  s.settle();
  assert.equal(s.position(), 100);
  s.scroll.to(3000);
  s.settle();
  assert.equal(s.position(), 100);
});

test("rounded browser scroll positions settle without a never-ending animation", () => {
  const s = surface(true);
  s.scroll.nudge(160);
  s.settle();
  assert.equal(s.position(), 160);
  s.scroll.nudge(1);
  s.settle();
  assert.equal(s.position(), 161);
});
