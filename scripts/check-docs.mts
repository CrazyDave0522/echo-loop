import { execFileSync } from "node:child_process";
import { lstatSync, readFileSync } from "node:fs";
import { posix as path } from "node:path";
import GithubSlugger from "github-slugger";
import { fromMarkdown } from "mdast-util-from-markdown";
import { toString } from "mdast-util-to-string";
import { visit } from "unist-util-visit";
import { isMap, parseDocument } from "yaml";

type Link = { source: string; line: number; url: string };

const errors: string[] = [];
const scripts = new Set(
  Object.keys(JSON.parse(readFileSync("package.json", "utf8")).scripts ?? {}),
);
const headings = new Map<string, Set<string>>();
const links: Link[] = [];
const targets = new Set(["."]);

// Git 路径统一使用 /。按文件清单匹配，在忽略大小写的文件系统上也能发现拼写不一致。
const files = execFileSync(
  "git",
  ["ls-files", "-z", "--cached", "--others", "--exclude-standard"],
  {
    encoding: "utf8",
  },
)
  .split("\0")
  .filter(
    (file) => file && lstatSync(file, { throwIfNoEntry: false })?.isFile(),
  );

for (const file of files) {
  let current = file;
  while (!targets.has(current)) {
    targets.add(current);
    current = path.dirname(current);
  }
}

function checkCommands(file: string, start: number, text: string) {
  // 只对照明确写出的脚本名，不解释变量，也不执行示例。
  const npm =
    /(?:^|&&|\|\||;)\s*(?:\$\s+)?npm\s+(?:run(?:-script)?\s+["']?([\w:@][\w.:@/-]*)|(test|start|stop|restart)\b)/g;
  for (const [offset, line] of text.split("\n").entries()) {
    for (const match of line.matchAll(npm)) {
      const name = match[1] ?? match[2];
      if (!scripts.has(name))
        errors.push(`${file}:${start + offset} 未定义 npm 脚本：${name}`);
    }
  }
}

function collectMarkdown(file: string) {
  const slugger = new GithubSlugger();
  const anchors = new Set<string>();
  headings.set(file, anchors);
  const source = readFileSync(file, "utf8");
  const tree = fromMarkdown(source);

  visit(tree, (node) => {
    const line = node.position?.start.line ?? 1;
    if (!file.startsWith("openspec/changes/archive/")) {
      if (node.type === "inlineCode") checkCommands(file, line, node.value);
      if (
        node.type === "code" &&
        (!node.lang ||
          /^(sh|bash|zsh|shell|console|powershell)$/i.test(node.lang))
      ) {
        const fenced = node.position?.start.offset ?? 0;
        checkCommands(
          file,
          line + Number(/^[~`]/.test(source[fenced])),
          node.value,
        );
      }
    }
    if (node.type === "heading") {
      anchors.add(
        slugger.slug(
          toString(node, { includeImageAlt: false, includeHtml: false }),
        ),
      );
    }
    if (
      node.type === "link" ||
      node.type === "image" ||
      node.type === "definition"
    ) {
      if (!/^(?:[a-z][\w+.-]*:|\/\/)/i.test(node.url)) {
        links.push({ source: file, line, url: node.url });
      }
    }
  });
}

function checkLink({ source, line, url }: Link) {
  const [address, fragment = ""] = url.split(/#(.*)/);
  let file, anchor;
  try {
    const pathname = decodeURIComponent(address.split("?")[0]);
    file = pathname.startsWith("/")
      ? path.normalize(pathname.slice(1))
      : path.join(path.dirname(source), pathname || path.basename(source));
    anchor = decodeURIComponent(fragment);
  } catch {
    errors.push(`${source}:${line} 链接编码无效：${url}`);
    return;
  }
  file = file.replace(/\/$/, "");
  if (!targets.has(file)) {
    errors.push(`${source}:${line} 找不到目标：${url}`);
    return;
  }
  const anchors =
    headings.get(file) ?? headings.get(path.join(file, "README.md"));
  if (anchor && anchors && !anchors.has(anchor)) {
    errors.push(`${source}:${line} 找不到标题锚点：${url}`);
  }
}

function readMetadata(file: string, text: string) {
  const doc = parseDocument(text);
  if (doc.errors.length || !isMap(doc.contents)) {
    errors.push(
      `${file}:1 YAML 无效：${doc.errors[0]?.message ?? "应为键值表"}`,
    );
    return;
  }
  return doc;
}

function checkSkill(dir: string) {
  const name = path.basename(dir);
  const file = `${dir}/SKILL.md`;
  if (!targets.has(file)) {
    errors.push(`${file}:1 技能缺少入口文件`);
    return;
  }
  const header = /^---\r?\n([\s\S]*?)\r?\n---[ \t]*\r?$/m.exec(
    readFileSync(file, "utf8"),
  );
  if (!header || header.index !== 0) {
    errors.push(`${file}:1 缺少 YAML 文件头`);
  } else {
    const meta = readMetadata(file, header[1]);
    if (meta) {
      if (
        meta.get("name") !== name ||
        name.length > 64 ||
        !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(name)
      ) {
        errors.push(
          `${file}:1 name 须与目录同名，最多 64 字符，仅用小写字母、数字和分隔用的连字符`,
        );
      }
      const description = meta.get("description");
      if (
        typeof description !== "string" ||
        !description.trim() ||
        description.length > 1024 ||
        /[<>]/.test(description)
      ) {
        errors.push(
          `${file}:1 description 应为不含尖括号的非空描述，最长 1024 字符`,
        );
      }
    }
  }

  const ui = `${dir}/agents/openai.yaml`;
  if (!targets.has(ui)) return;
  const config = readMetadata(ui, readFileSync(ui, "utf8"));
  if (!config) return;
  for (const section of ["interface", "policy"]) {
    if (config.has(section) && !isMap(config.get(section, true))) {
      errors.push(`${ui}:1 ${section} 应为键值表`);
    }
  }
  const prompt = config.getIn(["interface", "default_prompt"]);
  if (
    prompt !== undefined &&
    (typeof prompt !== "string" ||
      !prompt.match(/\$[a-z0-9-]+/g)?.includes(`$${name}`))
  ) {
    errors.push(`${ui}:1 default_prompt 应提及 $${name}`);
  }
  const implicit = config.getIn(["policy", "allow_implicit_invocation"]);
  if (implicit !== undefined && typeof implicit !== "boolean") {
    errors.push(`${ui}:1 allow_implicit_invocation 需要布尔值`);
  }
}

for (const dir of targets) {
  if (/^\.agents\/skills\/[^/]+$/.test(dir) && !files.includes(dir))
    checkSkill(dir);
}
for (const file of files) {
  if (/\.md$/i.test(file)) collectMarkdown(file);
}
for (const link of links) checkLink(link);

console.log(
  `检查了 ${headings.size} 份 Markdown、${links.length} 处本地链接。`,
);
if (errors.length) {
  console.error(errors.join("\n"));
  process.exitCode = 1;
}
