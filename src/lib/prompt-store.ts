// ============================================================================
// NOUNRICH Prompt Library — Client-side persistence, CRUD, search, sort, and
// variable extraction for the Prompt Library feature.
// Backed by localStorage. Follows the same patterns as chat-store.ts.
// ============================================================================

// ── Types ──────────────────────────────────────────────────────────────────

export interface Prompt {
  id: string;
  title: string;
  content: string;
  folderId: string | null;
  isFavorite: boolean;
  createdAt: number;
  updatedAt: number;
  lastUsedAt: number | null;
  useCount: number;
}

export interface PromptFolder {
  id: string;
  name: string;
  createdAt: number;
  promptCount: number; // computed, not stored
}

export interface PromptVariable {
  name: string;
  value: string;
}

export type PromptSortMode = "recent" | "alphabetical" | "created";

export interface PromptSearchQuery {
  query: string;
  folderId: string | null;
  sort: PromptSortMode;
  favoritesOnly: boolean;
}

// ── Storage keys ──────────────────────────────────────────────────────────

const PROMPTS_KEY = "nounrich:prompts";
const FOLDERS_KEY = "nounrich:prompt-folders";

// Variable regex: {{name}} captures "name"
const VARIABLE_REGEX = /\{\{(\w+)\}\}/g;

// ── Helpers ───────────────────────────────────────────────────────────────

let uidCounter = Date.now();
function uid(prefix = "pr"): string {
  return `${prefix}_${++uidCounter}_${Math.random().toString(36).slice(2, 8)}`;
}

function load<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function save<T>(key: string, data: T): void {
  localStorage.setItem(key, JSON.stringify(data));
}

// ── Variable extraction ──────────────────────────────────────────────────

/**
 * Extract unique variable names from prompt content.
 * Returns sorted array of variable names (e.g. ["company", "name", "topic"]).
 */
export function extractVariables(content: string): string[] {
  const vars = new Set<string>();
  let match: RegExpExecArray | null;
  const re = new RegExp(VARIABLE_REGEX.source, "g");
  while ((match = re.exec(content)) !== null) {
    vars.add(match[1]);
  }
  return Array.from(vars).sort();
}

/**
 * Replace all {{variable}} placeholders with provided values in a single pass.
 * Any variable without a provided value is left as-is.
 */
export function fillVariables(content: string, values: Record<string, string>): string {
  return content.replace(VARIABLE_REGEX, (_, name: string) => {
    return values[name] !== undefined ? values[name] : `{{${name}}}`;
  });
}

/**
 * Split content into literal segments and variable tokens for syntax highlighting.
 */
export interface ContentToken {
  type: "text" | "variable";
  value: string;
}

export function tokenizeContent(content: string): ContentToken[] {
  const tokens: ContentToken[] = [];
  let lastIndex = 0;
  const re = new RegExp(VARIABLE_REGEX.source, "g");
  let match: RegExpExecArray | null;

  while ((match = re.exec(content)) !== null) {
    if (match.index > lastIndex) {
      tokens.push({ type: "text", value: content.slice(lastIndex, match.index) });
    }
    tokens.push({ type: "variable", value: match[0] });
    lastIndex = re.lastIndex;
  }

  if (lastIndex < content.length) {
    tokens.push({ type: "text", value: content.slice(lastIndex) });
  }

  return tokens;
}

// ── Folder CRUD ──────────────────────────────────────────────────────────

export function getFolders(): PromptFolder[] {
  const folders = load<{ id: string; name: string; createdAt: number }[]>(FOLDERS_KEY, []);
  const prompts = getPromptsRaw();
  return folders.map((f) => ({
    ...f,
    promptCount: prompts.filter((p) => p.folderId === f.id).length,
  }));
}

export function createFolder(name: string): PromptFolder {
  const folders = load<{ id: string; name: string; createdAt: number }[]>(FOLDERS_KEY, []);
  const folder = { id: uid("fol"), name, createdAt: Date.now() };
  folders.push(folder);
  save(FOLDERS_KEY, folders);
  return { ...folder, promptCount: 0 };
}

export function renameFolder(id: string, name: string): void {
  const folders = load<{ id: string; name: string; createdAt: number }[]>(FOLDERS_KEY, []);
  const folder = folders.find((f) => f.id === id);
  if (!folder) return;
  folder.name = name;
  save(FOLDERS_KEY, folders);
}

export function deleteFolder(id: string): void {
  // Delete folder and move all prompts inside to uncategorized
  const folders = load<{ id: string; name: string; createdAt: number }[]>(FOLDERS_KEY, []);
  save(FOLDERS_KEY, folders.filter((f) => f.id !== id));

  const prompts = load<Prompt[]>(PROMPTS_KEY, []);
  let changed = false;
  for (const p of prompts) {
    if (p.folderId === id) {
      p.folderId = null;
      changed = true;
    }
  }
  if (changed) save(PROMPTS_KEY, prompts);
}

// ── Prompt CRUD ──────────────────────────────────────────────────────────

function getPromptsRaw(): Prompt[] {
  return load<Prompt[]>(PROMPTS_KEY, []);
}

function persistPrompts(prompts: Prompt[]): void {
  save(PROMPTS_KEY, prompts);
}

export function getPrompts(query?: PromptSearchQuery): Prompt[] {
  let prompts = getPromptsRaw();

  if (query) {
    // Filter by folder
    if (query.folderId !== null) {
      prompts = prompts.filter((p) => p.folderId === query.folderId);
    }

    // Filter favorites
    if (query.favoritesOnly) {
      prompts = prompts.filter((p) => p.isFavorite);
    }

    // Search across title + content
    const q = query.query.toLowerCase().trim();
    if (q) {
      const terms = q.split(/\s+/).filter(Boolean);
      prompts = prompts.filter((p) => {
        const haystack = (p.title + " " + p.content).toLowerCase();
        return terms.every((t) => haystack.includes(t));
      });
    }

    // Sort
    switch (query.sort) {
      case "recent":
        prompts.sort((a, b) => (b.lastUsedAt ?? b.createdAt) - (a.lastUsedAt ?? a.createdAt));
        break;
      case "alphabetical":
        prompts.sort((a, b) => a.title.localeCompare(b.title));
        break;
      case "created":
        prompts.sort((a, b) => b.createdAt - a.createdAt);
        break;
    }
  }

  return prompts;
}

export function getPrompt(id: string): Prompt | null {
  return getPromptsRaw().find((p) => p.id === id) ?? null;
}

export function createPrompt(title: string, content: string, folderId: string | null = null): Prompt {
  const now = Date.now();
  const prompt: Prompt = {
    id: uid("pr"),
    title,
    content,
    folderId,
    isFavorite: false,
    createdAt: now,
    updatedAt: now,
    lastUsedAt: null,
    useCount: 0,
  };
  const all = getPromptsRaw();
  all.unshift(prompt);
  persistPrompts(all);
  return prompt;
}

export function updatePrompt(id: string, updates: Partial<Pick<Prompt, "title" | "content" | "folderId">>): boolean {
  const all = getPromptsRaw();
  const prompt = all.find((p) => p.id === id);
  if (!prompt) return false;
  if (updates.title !== undefined) prompt.title = updates.title;
  if (updates.content !== undefined) prompt.content = updates.content;
  if (updates.folderId !== undefined) prompt.folderId = updates.folderId;
  prompt.updatedAt = Date.now();
  persistPrompts(all);
  return true;
}

export function deletePrompt(id: string): void {
  persistPrompts(getPromptsRaw().filter((p) => p.id !== id));
}

export function duplicatePrompt(id: string): Prompt | null {
  const original = getPrompt(id);
  if (!original) return null;
  return createPrompt(
    original.title + " (copy)",
    original.content,
    original.folderId,
  );
}

export function toggleFavorite(id: string): boolean {
  const all = getPromptsRaw();
  const prompt = all.find((p) => p.id === id);
  if (!prompt) return false;
  prompt.isFavorite = !prompt.isFavorite;
  persistPrompts(all);
  return prompt.isFavorite;
}

export function markUsed(id: string): void {
  const all = getPromptsRaw();
  const prompt = all.find((p) => p.id === id);
  if (!prompt) return;
  prompt.lastUsedAt = Date.now();
  prompt.useCount += 1;
  persistPrompts(all);
}

export function getRecentlyUsed(limit = 5): Prompt[] {
  return getPromptsRaw()
    .filter((p) => p.lastUsedAt !== null)
    .sort((a, b) => (b.lastUsedAt ?? 0) - (a.lastUsedAt ?? 0))
    .slice(0, limit);
}

export function getPromptCount(): number {
  return getPromptsRaw().length;
}
