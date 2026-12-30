import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { createRequire } from "node:module";
import ts from "typescript";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
const require = createRequire(import.meta.url),
  cache = new Map();
// Server-render the actual template and contexts without browser-only motion or CSS.
const motion = new Proxy(
  {},
  {
    get:
      (_, tag) =>
      ({ children, initial, animate, whileInView, viewport, transition, ...props }) =>
        React.createElement(tag, props, children),
  },
);
export function load(file) {
  file = resolve(file);
  if (cache.has(file)) return cache.get(file).exports;
  const mod = { exports: {} };
  cache.set(file, mod);
  const output = ts.transpileModule(readFileSync(file, "utf8").replaceAll("import.meta.env", "({})"), {
    fileName: file,
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      esModuleInterop: true,
      jsx: ts.JsxEmit.ReactJSX,
      target: ts.ScriptTarget.ES2022,
    },
  }).outputText;
  const local = (id) => {
    if (id.endsWith(".css")) return {};
    if(id.endsWith("?raw")) return readFileSync(resolve(dirname(file),id.slice(0,-4)),"utf8");
    if(id.endsWith(".json")) return JSON.parse(readFileSync(resolve(dirname(file),id),"utf8"));
    if (id === "framer-motion")
      return {
        motion,
        useReducedMotion:()=>false,
        useInView:()=>true,
        useScroll:()=>({scrollYProgress:0}),
        useSpring:v=>v,
        useTransform:()=>0,
        MotionConfig: ({ children }) => children,
        AnimatePresence: ({ children }) => children,
      };
    if (id === "lucide-react")
      return new Proxy({}, { get: () => (props) => React.createElement("svg", props) });
    if (id.startsWith("@/") || id.startsWith(".")) {
      const target = id.startsWith("@/") ? resolve("src", id.slice(2)) : resolve(dirname(file), id);
      return load(existsSync(target + ".tsx") ? target + ".tsx" : target + ".ts");
    }
    return require(id);
  };
  new Function("require", "module", "exports", output)(local, mod, mod.exports);
  return mod.exports;
}

