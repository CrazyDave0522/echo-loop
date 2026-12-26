import { lstatSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { advance, times, type Frame } from "./scenarios.mts";

const directory = ".echo-loop-demo";
const file = join(directory, "monitoring.sqlite");

function exists() {
  const folder = lstatSync(directory, { throwIfNoEntry: false });
  if (!folder) return false;
  if (!folder.isDirectory()) throw new Error("演示目录异常");
  const entry = lstatSync(file, { throwIfNoEntry: false });
  if (!entry) return false;
  if (!entry.isFile() || entry.size === 0) throw new Error("演示文件异常");
  return true;
}

function load(db: DatabaseSync): Frame[] {
  const frames: Frame[] = [];
  const rows = db.prepare(
    "SELECT step, snapshot FROM demo_frames ORDER BY step",
  );
  for (const row of rows.iterate()) {
    // 固定样例可逐轮核对完整内容，拒绝旧版本、缺轮或混入其他数据的记录。
    const expected = advance(frames.at(-1));
    if (
      row.step !== frames.length + 1 ||
      row.snapshot !== JSON.stringify(expected)
    ) {
      throw new Error("本地进度与当前样例不一致");
    }
    frames.push(JSON.parse(row.snapshot));
  }
  return frames;
}

export function readFrames() {
  if (!exists()) return [];
  const db = new DatabaseSync(file, { readOnly: true, timeout: 3000 });
  try {
    return load(db);
  } finally {
    db.close();
  }
}

export function saveNext(reset = false) {
  const found = exists();
  if (!found && reset) return [];
  mkdirSync(directory, { recursive: true, mode: 0o700 });
  const db = new DatabaseSync(file, { timeout: 3000 });
  try {
    db.exec("BEGIN IMMEDIATE");
    if (!found) {
      db.exec(
        "CREATE TABLE IF NOT EXISTS demo_frames (step INTEGER PRIMARY KEY, snapshot TEXT NOT NULL)",
      );
    }
    if (reset) db.exec("DELETE FROM demo_frames");
    const frames = load(db);
    if (!reset && frames.length < times.length) {
      const next = advance(frames.at(-1));
      frames.push(next);
      db.prepare("INSERT INTO demo_frames (step, snapshot) VALUES (?, ?)").run(
        frames.length,
        JSON.stringify(next),
      );
    }
    db.exec("COMMIT");
    return frames;
  } finally {
    // 发生异常时，关闭连接会回滚尚未提交的这一轮。
    db.close();
  }
}
