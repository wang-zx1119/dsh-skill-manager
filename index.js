// host.ts
import { homedir } from "node:os";
import { join as join2 } from "node:path";

// library.ts
import { join } from "node:path";
import * as fs from "node:fs";
import { randomUUID } from "node:crypto";
import { load } from "cheerio";
import Turndown from "turndown";
var site = "https://www.skills.sh/";
var markdown = new Turndown({ headingStyle: "atx", codeBlockStyle: "fenced" });
function parse(id) {
  const parts = id.split("/");
  if (parts.length !== 3 || parts.some((p) => !/^[a-z0-9][a-z0-9_.-]{0,99}$/i.test(p) || /\.$|^(con|prn|aux|nul|com\d|lpt\d)(\.|$)/i.test(p))) throw Error("\u6280\u80FD\u8DEF\u5F84\u65E0\u6548");
  const [owner, repo, name2] = parts;
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(name2)) throw Error("DSH \u4E0D\u652F\u6301\u6B64\u6280\u80FD\u540D");
  return { id, name: name2, source: owner + "/" + repo, url: site + id };
}
async function download(url) {
  const r = await fetch(url, { redirect: "error", signal: AbortSignal.timeout(15e3) });
  if (!r.ok) throw Error("\u6765\u6E90\u5931\u6548\u6216\u7F51\u7EDC\u5F02\u5E38 \xB7 HTTP " + r.status);
  let text = "";
  const decoder = new TextDecoder();
  for await (const chunk of r.body) {
    text += decoder.decode(chunk, { stream: true });
    if (text.length > 3e6) throw Error("\u9875\u9762\u8FC7\u5927");
  }
  return text + decoder.decode();
}
function directory(path) {
  const stat = fs.lstatSync(path, { throwIfNoEntry: false });
  if (stat && !stat.isDirectory()) throw Error("\u62D2\u7EDD\u94FE\u63A5\u6216\u5F02\u5E38\u76EE\u5F55");
  return !!stat;
}
function library(root, request = download) {
  async function detail(id) {
    const skill = parse(id);
    const $ = load(await request(skill.url));
    const description = $('meta[name="description"]').attr("content")?.trim();
    const html = $(".prose").first().html();
    if (!description || !html?.trim()) throw Error("\u6765\u6E90\u5931\u6548\u6216\u7F3A\u5C11\u6B63\u6587");
    const body = markdown.turndown(html);
    if (!body) throw Error("\u6B63\u6587\u4E3A\u7A7A");
    const file = [
      "---",
      "name: " + skill.name,
      "description: " + JSON.stringify(description),
      "shelf-source: " + id,
      "---",
      "",
      body,
      ""
    ].join("\n");
    return { ...skill, description, file };
  }
  function read(name2) {
    const dir = join(root, name2);
    if (!directory(dir)) return;
    const path = join(dir, "SKILL.md");
    const stat = fs.lstatSync(path, { throwIfNoEntry: false });
    if (!stat?.isFile() || stat.nlink !== 1 || stat.size > 4e6) throw Error("\u76EE\u5F55\u51B2\u7A81\u6216\u6587\u4EF6\u5F02\u5E38");
    const file = fs.readFileSync(path, "utf8");
    const [, header, desc, source] = file.split(/\r?\n/);
    if (header !== "name: " + name2 || !source?.startsWith("shelf-source: ")) throw Error("\u5DF2\u6709\u540C\u540D\u6280\u80FD\uFF0C\u62D2\u7EDD\u63A5\u7BA1");
    const skill = parse(source.slice(14));
    if (skill.name !== name2) throw Error("\u6765\u6E90\u4E0E\u76EE\u5F55\u4E0D\u7B26");
    return { ...skill, description: String(JSON.parse(desc.slice(13))), file };
  }
  return async function run(action, id = "", confirmed = false) {
    if (action === "search") {
      const q = id.trim().slice(0, 100);
      if (!q) return [];
      const data = JSON.parse(await request(site + "api/search?limit=6&q=" + encodeURIComponent(q)));
      if (!Array.isArray(data.skills)) throw Error("\u641C\u7D22\u670D\u52A1\u8FD4\u56DE\u5F02\u5E38");
      return Promise.all(data.skills.filter((s) => {
        try {
          parse(s.id);
          return true;
        } catch {
          return false;
        }
      }).slice(0, 6).map(async (row) => {
        const skill = parse(row.id);
        let description;
        try {
          description = (await detail(skill.id)).description;
        } catch {
          description = "\u7B80\u4ECB\u6682\u4E0D\u53EF\u7528\uFF0C\u8BF7\u67E5\u770B\u539F\u6587";
        }
        return { ...skill, description, installs: Number(row.installs) || 0 };
      }));
    }
    if (action === "list") {
      if (!directory(root)) return [];
      return fs.readdirSync(root).flatMap((name3) => {
        try {
          parse("local/local/" + name3);
          const local2 = read(name3);
          if (local2) return [{ ...parse(local2.id), description: local2.description }];
        } catch {
        }
        return [];
      });
    }
    const { name: name2 } = parse(id);
    if (!["install", "check", "update", "remove"].includes(action)) throw Error("\u64CD\u4F5C\u65E0\u6548");
    if (action !== "install" && action !== "check" && confirmed !== true) throw Error("\u8BF7\u5148\u786E\u8BA4\u64CD\u4F5C");
    if (!directory(root)) {
      if (action !== "install") throw Error("\u672C\u5730\u6280\u80FD\u4E0D\u5B58\u5728");
      fs.mkdirSync(root, { recursive: true });
    }
    const dir = join(root, name2);
    const path = join(dir, "SKILL.md");
    const local = read(name2);
    if (local && local.id !== id) throw Error("\u540C\u540D\u6280\u80FD\u6765\u6E90\u51B2\u7A81");
    if (!local && action !== "install") throw Error("\u672C\u5730\u6280\u80FD\u4E0D\u5B58\u5728");
    if (action === "remove") {
      if (fs.readdirSync(dir).length !== 1) throw Error("\u76EE\u5F55\u542B\u5176\u4ED6\u6587\u4EF6\uFF0C\u8BF7\u5148\u624B\u52A8\u68C0\u67E5");
      fs.unlinkSync(path);
      fs.rmdirSync(dir);
      return;
    }
    if (local && action === "install" && confirmed !== true) throw Error("\u5DF2\u5B89\u88C5\uFF0C\u8BF7\u786E\u8BA4\u8986\u76D6");
    const remote = await detail(id);
    if (action === "check") return remote.file !== local?.file;
    if (!directory(root) || read(name2)?.file !== local?.file) throw Error("\u672C\u5730\u72B6\u6001\u53D8\u5316\uFF0C\u8BF7\u5237\u65B0");
    if (!local) fs.mkdirSync(dir);
    const temp = join(dir, randomUUID() + ".tmp");
    try {
      fs.writeFileSync(temp, remote.file, { flag: "wx" });
      fs.renameSync(temp, path);
    } catch (error) {
      fs.rmSync(temp, { force: true });
      if (!local && !fs.readdirSync(dir).length) fs.rmdirSync(dir);
      throw error;
    }
  };
}

// host.ts
var name = "skill-shelf";
var inject = ["webServer"];
function apply(ctx) {
  const run = library(join2(process.env.DSH_HOME || join2(homedir(), ".dsh"), "skills"));
  ctx.effect(() => ctx.webServer.register({
    kind: "exact",
    path: "/api/skill-shelf",
    auth: "required",
    async handler(req, res, peer) {
      res.setHeader("Content-Type", "application/json; charset=utf-8");
      if (peer?.principal.kind !== "owner" || req.method !== "POST" || req.headers["x-shelf"] !== "1" || req.headers["sec-fetch-site"] !== "same-origin") {
        res.writeHead(403).end("{}");
        return;
      }
      try {
        let raw = "";
        for await (const chunk of req) {
          raw += chunk;
          if (raw.length > 2048) throw Error("\u8BF7\u6C42\u8FC7\u957F");
        }
        const { action, id, confirmed } = JSON.parse(raw);
        const result = await run(action, id, confirmed);
        res.end(JSON.stringify({ result }));
      } catch (e) {
        res.writeHead(400).end(JSON.stringify({ error: e instanceof Error ? e.message : "\u64CD\u4F5C\u5931\u8D25" }));
      }
    }
  }));
}
export {
  apply,
  inject,
  name
};
