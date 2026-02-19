import { readFileSync, existsSync } from "node:fs";
import { resolve, join } from "node:path";
import type { Workspace } from "../types.js";

/** Default workspace directory */
const DEFAULT_WORKSPACE_DIR = resolve("workspace");

/** Load workspace markdown files into a Workspace object */
export function loadWorkspace(dir?: string): Workspace {
  const workspaceDir = dir || process.env.WORKSPACE_DIR || DEFAULT_WORKSPACE_DIR;

  const identity = loadFile(join(workspaceDir, "IDENTITY.md"));
  const soul = loadFile(join(workspaceDir, "SOUL.md"));

  if (!identity && !soul) {
    console.warn(`Warning: no workspace files found in ${workspaceDir}`);
  }

  return { identity, soul };
}

/** Read a file or return empty string */
function loadFile(path: string): string {
  if (!existsSync(path)) return "";
  try {
    return readFileSync(path, "utf-8").trim();
  } catch {
    console.warn(`Warning: could not read ${path}`);
    return "";
  }
}
