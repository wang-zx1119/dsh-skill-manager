<div align="center">

# Skill Shelf　·　技能管理

在 DeepSeek Harness 设置里搜索 Skills.sh，核对来源，安装到本机，随时检查内容变化。

[观看中文演示](https://github.com/wang-zx1119/dsh-skill-manager/releases/download/v1.0.0/skill-shelf.mp4)　 · 　[下载插件](https://github.com/wang-zx1119/dsh-skill-manager/releases/latest)　 · 　[开发记录](https://github.com/wang-zx1119/dsh-skill-manager/pulls?q=is%3Apr+is%3Amerged)

</div>

```sh
dsh plugin --profile web add https://api.github.com/repos/wang-zx1119/dsh-skill-manager/tarball/main
```

安装后启动或重启 `dsh web`，进入 **账号菜单 → 设置 → 技能管理**。使用 Web 服务所在机器的管理员会话。实测环境为 Windows、Node.js 24 和 DSH 0.3.0-rc.5。

![在 DSH 设置中搜索 find-skills](docs/search.png)

## 用 find-skills 走一遍

1. 在「发现技能」搜索 `find-skills`。对照来源、安装量和简介，通过 Skills.sh 链接审阅正文。
2. 选择 `vercel-labs/skills` 的条目，点击「安装」。进入「已安装」，点击「检查更新」。
3. 若内容有变化，确认后才会覆盖本地文件。手动编辑也会触发差异。来源不可用时可以继续使用已有版本。
4. 点击「卸载」后可取消。确认后只删除托管文件及空目录。如果目录里有其他文件，插件会中止卸载。

> **同步范围**　仅访问 www.skills.sh。每次最多展示六条符合 DSH 命名和仓库路径要求的结果。插件将详情页展示的正文转回 Markdown，使用页面简介生成 front matter。脚本、引用文件、原仓库的附加配置与资源需要另行核对。站点改版可能影响解析。

## 文件如何进入 DSH

| 步骤 | 实现 |
| --- | --- |
| 注册 | Cordis patch 载入 Host，浏览器模块在 `settings.section` 注册独立入口。 |
| 搜索 | Host 请求站内搜索，再并发读取详情。单条简介失败时保留该条目的站内链接。 |
| 发现 | 用户目录为 `$DSH_HOME/skills/<name>/SKILL.md`，默认在 `~/.dsh/skills`。新建会话可重新加载用户技能。 |
| 管理 | 用 `shelf-source` 记录来源。检查时比较生成内容，用户确认后在同一目录写临时文件并重命名。 |
| 保护 | 仅接受同源、通过认证的 owner 请求。拒绝路径穿越、保留名、链接、同名异源和未托管文件。 |

技能列表只显示本插件托管的有效条目。安装目录属于运行 DSH 的机器。并发使用其他文件管理器时，请避免同时改动技能目录。

## 本地开发

```sh
npm ci
npm run typecheck
npm run build
npm test
```

构建产物随仓库提交，安装时可直接加载。用 `npm pack` 生成本地包，通过 `dsh plugin --profile web add ./dsh-skill-manager-1.0.0.tgz` 进行隔离验证。移除插件使用 `dsh plugin --profile web remove dsh-skill-manager`。如需同时清理托管技能，请先在界面逐项卸载。

| 入口 | 关注点 |
| --- | --- |
| [client.tsx](client.tsx) | 设置插槽、加载与错误状态、操作确认 |
| [host.ts](host.ts) | DSH 路由、权限、请求体限制 |
| [library.ts](library.ts) | 搜索、正文转换、文件生命周期 |
| [library.test.mjs](library.test.mjs) | 临时目录、模拟站内响应、失败回滚、路径边界 |

## 开发记录

按 Matt Pocock Skills 的 setup → ask-matt → 规格 → 工单 → 测试与实现 → 评审流程推进。[规格 #3](../../issues/3) · [核心 #4](../../issues/4) · [设置页 #5](../../issues/5) · [命名兼容 #9](../../issues/9)

Codex 参与需求梳理、代码生成、测试与 PR 编写。PR 中记录验证情况和人工复核状态。

