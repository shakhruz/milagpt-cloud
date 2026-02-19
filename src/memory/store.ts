import { readFileSync, writeFileSync, existsSync, mkdirSync } from "node:fs";
import { dirname } from "node:path";

/** Simple file-based JSON storage */
export class FileStore<T> {
  constructor(private path: string) {}

  read(): T | null {
    if (!existsSync(this.path)) return null;
    try {
      return JSON.parse(readFileSync(this.path, "utf-8")) as T;
    } catch {
      return null;
    }
  }

  write(data: T): void {
    const dir = dirname(this.path);
    if (!existsSync(dir)) mkdirSync(dir, { recursive: true });
    writeFileSync(this.path, JSON.stringify(data, null, 2), "utf-8");
  }

  exists(): boolean {
    return existsSync(this.path);
  }
}
