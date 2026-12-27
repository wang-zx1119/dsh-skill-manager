window.__ModuleLoader__.load({id:"dsh-skill-manager",factory:require=>{const module={exports:{}};const exports=module.exports;
"use strict";
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name2 in all)
    __defProp(target, name2, { get: all[name2], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// client.tsx
var client_exports = {};
__export(client_exports, {
  Shelf: () => Shelf,
  apply: () => apply,
  inject: () => inject,
  name: () => name
});
module.exports = __toCommonJS(client_exports);
var import_react = __toESM(require("react"), 1);
var name = "skill-shelf";
var inject = ["slots"];
function apply({ slots }) {
  slots.inject("settings.section", () => slots.register({
    name: "settings.section",
    id: "skill-shelf",
    order: 45,
    label: () => "\u6280\u80FD\u7BA1\u7406"
  }, Shelf));
}
async function api(action, id = "", confirmed = false) {
  const r = await fetch("/api/skill-shelf", { method: "POST", headers: { "X-Shelf": "1", "Content-Type": "application/json" }, body: JSON.stringify({ action, id, confirmed }) });
  const data = await r.json();
  if (!r.ok) throw Error(data.error || "\u8BF7\u4F7F\u7528\u672C\u673A\u7BA1\u7406\u5458\u4F1A\u8BDD");
  return data.result;
}
var labels = { install: "\u5B89\u88C5", update: "\u66F4\u65B0", remove: "\u5378\u8F7D", check: "\u68C0\u67E5\u66F4\u65B0", search: "\u641C\u7D22", list: "\u5237\u65B0" };
function Shelf() {
  const [query, setQuery] = (0, import_react.useState)("find-skills");
  const [results, setResults] = (0, import_react.useState)(null);
  const [local, setLocal] = (0, import_react.useState)([]);
  const [mine, setMine] = (0, import_react.useState)(false);
  const [busy, setBusy] = (0, import_react.useState)("");
  const [notice, setNotice] = (0, import_react.useState)("");
  const [changes, setChanges] = (0, import_react.useState)({});
  async function execute(action, id = "") {
    const overwrite = action === "install" && local.some((s) => s.id === id);
    const confirmNeeded = overwrite || action === "remove" || action === "update";
    const verb = overwrite ? "\u8986\u76D6" : labels[action];
    if (confirmNeeded && !window.confirm("\u786E\u8BA4" + verb + " " + id + "\uFF1F\u672C\u5730\u4FEE\u6539\u5C06\u4E22\u5931\u3002")) return;
    setBusy(verb + "\u4E2D\u2026");
    setNotice("");
    try {
      const value = await api(action, id, confirmNeeded);
      if (action === "search") setResults(value);
      else if (action === "check") setChanges((old) => ({ ...old, [id]: value }));
      else {
        setLocal(await api("list"));
        setChanges({});
        if (action !== "list") setNotice(verb + "\u6210\u529F \xB7 " + id.split("/").pop());
      }
    } catch (e) {
      setNotice("\u64CD\u4F5C\u5931\u8D25 \xB7 " + (e instanceof Error ? e.message : "\u8BF7\u91CD\u8BD5"));
    } finally {
      setBusy("");
    }
  }
  (0, import_react.useEffect)(() => {
    void execute("list");
  }, []);
  const rows = mine ? local : results;
  return /* @__PURE__ */ import_react.default.createElement("section", { className: "shelf" }, /* @__PURE__ */ import_react.default.createElement("style", null, `
 .shelf{font-size:14px;line-height:1.6;padding:22px 24px 70px;max-width:900px;margin:auto;overflow:auto;height:100%;color:inherit;box-sizing:border-box}
 .shelf h2{font-size:24px;font-weight:650;margin:4px 0 16px;letter-spacing:-.5px}
 .shelf button,.shelf input{font:inherit;color:inherit;padding:7px 14px;border-radius:9px;background:transparent;border:1px solid #8885;cursor:pointer}
 .shelf button:hover{background:#80808018}
 .shelf button:disabled{opacity:.55}
 .shelf .primary{background:#126956;color:white;border-color:#126956}
 .shelf .primary:hover{background:#0c5645}
 .shelf small{opacity:.75;font-size:12px}
 .shelf form,.shelf nav,.shelf footer{display:flex;gap:9px;align-items:center;flex-wrap:wrap;margin:12px 0}
 .shelf nav button{border:none;font-weight:600}
 .shelf input{min-width:120px;flex:1;cursor:text}
 .shelf article{border:1px solid #8884;border-radius:14px;padding:16px 19px;margin:12px 0;overflow-wrap:anywhere}
 .shelf strong{font-size:17px}
 .shelf p{margin:6px 0;opacity:.82}
 .shelf a{color:inherit;text-decoration:underline;text-underline-offset:3px}
 .shelf footer{margin-bottom:0}
 .shelf output{color:#29937a}
 `), /* @__PURE__ */ import_react.default.createElement("small", null, "SKILLS.SH\u3000/\u3000DEEPSEEK HARNESS"), /* @__PURE__ */ import_react.default.createElement("h2", null, "\u6280\u80FD\u7BA1\u7406"), /* @__PURE__ */ import_react.default.createElement("nav", null, /* @__PURE__ */ import_react.default.createElement("button", { className: !mine ? "primary" : "", onClick: () => {
    setMine(false);
    setNotice("");
  } }, "\u53D1\u73B0\u6280\u80FD"), /* @__PURE__ */ import_react.default.createElement("button", { className: mine ? "primary" : "", onClick: () => {
    setMine(true);
    void execute("list");
  }, disabled: !!busy }, "\u5DF2\u5B89\u88C5 \xB7 ", local.length)), !mine && /* @__PURE__ */ import_react.default.createElement("form", { onSubmit: (e) => {
    e.preventDefault();
    void execute("search", query);
  } }, /* @__PURE__ */ import_react.default.createElement("input", { "aria-label": "\u641C\u7D22\u6280\u80FD", value: query, maxLength: 100, onChange: (e) => setQuery(e.target.value), placeholder: "\u8F93\u5165\u6280\u80FD\u5173\u952E\u8BCD" }), /* @__PURE__ */ import_react.default.createElement("button", { className: "primary", disabled: !!busy || !query.trim() }, "\u641C\u7D22")), /* @__PURE__ */ import_react.default.createElement("small", null, "\u4EC5\u540C\u6B65\u9875\u9762\u6307\u4EE4\u3002\u8BF7\u5148\u5BA1\u9605\u6765\u6E90\uFF0C\u542B\u811A\u672C\u6216\u9644\u4EF6\u7684\u6280\u80FD\u53EF\u80FD\u9700\u8981\u624B\u52A8\u8865\u9F50\u3002"), /* @__PURE__ */ import_react.default.createElement("div", { role: "status" }, busy || notice), !busy && !rows?.length && /* @__PURE__ */ import_react.default.createElement("p", null, mine ? "\u6682\u65E0\u6258\u7BA1\u6280\u80FD" : rows ? "\u6CA1\u6709\u5339\u914D\u7684\u6280\u80FD\uFF0C\u8BD5\u8BD5\u5176\u4ED6\u5173\u952E\u8BCD" : "\u8F93\u5165\u5173\u952E\u8BCD\uFF0C\u641C\u7D22 Skills.sh"), rows?.map((skill) => {
    const { id, name: name2, description, source, url, installs } = skill;
    const button = (action, primary = false) => /* @__PURE__ */ import_react.default.createElement("button", { disabled: !!busy, className: primary ? "primary" : "", onClick: () => execute(action, id) }, labels[action]);
    return /* @__PURE__ */ import_react.default.createElement("article", { key: id }, /* @__PURE__ */ import_react.default.createElement("strong", null, name2), /* @__PURE__ */ import_react.default.createElement("div", null, /* @__PURE__ */ import_react.default.createElement("small", null, source, " ", installs !== void 0 && " \xB7 " + installs.toLocaleString() + " \u6B21\u5B89\u88C5")), /* @__PURE__ */ import_react.default.createElement("p", null, description), /* @__PURE__ */ import_react.default.createElement("footer", null, /* @__PURE__ */ import_react.default.createElement("a", { href: url, target: "_blank", rel: "noreferrer" }, "Skills.sh \u2197"), /* @__PURE__ */ import_react.default.createElement("span", { style: { flex: 1 } }), mine ? /* @__PURE__ */ import_react.default.createElement(import_react.default.Fragment, null, id in changes && /* @__PURE__ */ import_react.default.createElement("output", null, changes[id] ? "\u5185\u5BB9\u6709\u53D8\u5316" : "\u5DF2\u662F\u6700\u65B0"), button("check"), changes[id] && button("update", true), button("remove")) : local.some((s) => s.id === id) ? /* @__PURE__ */ import_react.default.createElement("button", { disabled: !!busy, onClick: () => execute("install", id) }, "\u8986\u76D6\u5B89\u88C5") : button("install", true)));
  }));
}
return module.exports;}});
