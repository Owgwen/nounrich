"use client";

// ============================================================================
// PromptLibrary — Reusable prompt library panel. Used both as a full-page
// view (src/app/prompts/page.tsx) and as a side drawer inside AI Chat.
//
// Features: folder tree, search, sort (recent/alpha/created), favorites,
// CRUD (create, duplicate, rename, delete), variable modal integration,
// recently used section, and an onInsert callback for chat integration.
// ============================================================================

import { useState, useCallback, useEffect, useRef, startTransition } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Plus,
  Search,
  Folder,
  FolderPlus,
  MoreHorizontal,
  Star,
  Copy,
  Pencil,
  Trash2,
  Clock,
  ArrowUpDown,
  Sparkles,
  FileText,
  X,
  Check,
} from "lucide-react";
import Highlight from "./Highlight";
import PromptEditor from "./PromptEditor";
import VariableModal from "./VariableModal";
import {
  getFolders,
  getPrompts,
  createFolder,
  renameFolder,
  deleteFolder,
  createPrompt,
  updatePrompt,
  deletePrompt,
  duplicatePrompt,
  toggleFavorite,
  markUsed,
  getRecentlyUsed,
  type Prompt,
  type PromptFolder,
  type PromptSortMode,
} from "@/lib/prompt-store";

// ── Props ─────────────────────────────────────────────────────────────────

interface PromptLibraryProps {
  /** Called when user wants to insert a prompt into the chat input. */
  onInsert?: (content: string) => void;
  /** Whether to show recently used section at top */
  showRecent?: boolean;
  /** Compact mode — hides folder tree, shows flat list */
  compact?: boolean;
  /** Placeholder for the search input */
  searchPlaceholder?: string;
}

// ── Component ─────────────────────────────────────────────────────────────

export default function PromptLibrary({
  onInsert,
  showRecent = true,
  compact = false,
  searchPlaceholder = "Search prompts…",
}: PromptLibraryProps) {
  // ── State ─────────────────────────────────────────────────────────────

  const [folders, setFolders] = useState<PromptFolder[]>([]);
  const [prompts, setPrompts] = useState<Prompt[]>([]);
  const [recentPrompts, setRecentPrompts] = useState<Prompt[]>([]);
  const [activeFolderId, setActiveFolderId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [sortMode, setSortMode] = useState<PromptSortMode>("recent");
  const [favoritesOnly, setFavoritesOnly] = useState(false);

  // Create/rename state
  const [showCreatePrompt, setShowCreatePrompt] = useState(false);
  const [showCreateFolder, setShowCreateFolder] = useState(false);
  const [editingTitle, setEditingTitle] = useState<string | null>(null);
  const [renamingFolder, setRenamingFolder] = useState<string | null>(null);
  const [newPromptTitle, setNewPromptTitle] = useState("");
  const [newPromptContent, setNewPromptContent] = useState("");
  const [newFolderName, setNewFolderName] = useState("");
  const [renameValue, setRenameValue] = useState("");
  const [contextMenu, setContextMenu] = useState<{
    x: number;
    y: number;
    promptId: string;
  } | null>(null);
  const [selectedPrompt, setSelectedPrompt] = useState<string | null>(null);

  // Variable modal
  const [variableModal, setVariableModal] = useState<{
    prompt: Prompt;
  } | null>(null);

  // Debounce ref for search
  const searchRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const debouncedSearch = useRef("");

  // ── Load data ─────────────────────────────────────────────────────────

  const refresh = useCallback(() => {
    setFolders(getFolders());
    setPrompts(
      getPrompts({
        query: debouncedSearch.current,
        folderId: activeFolderId,
        sort: sortMode,
        favoritesOnly,
      }),
    );
    if (showRecent) {
      setRecentPrompts(getRecentlyUsed());
    }
  }, [activeFolderId, sortMode, favoritesOnly, showRecent]);

  useEffect(() => {
    startTransition(() => refresh());
  }, [refresh]);

  // ── Search with debounce ──────────────────────────────────────────────

  const handleSearchChange = useCallback(
    (value: string) => {
      setSearchQuery(value);
      if (searchRef.current) clearTimeout(searchRef.current);
      searchRef.current = setTimeout(() => {
        debouncedSearch.current = value;
        refresh();
      }, 200);
    },
    [refresh],
  );

  // Close context menu on click outside
  useEffect(() => {
    const handler = () => setContextMenu(null);
    if (contextMenu) {
      document.addEventListener("click", handler);
      return () => document.removeEventListener("click", handler);
    }
  }, [contextMenu]);

  // ── Folder actions ────────────────────────────────────────────────────

  const handleCreateFolder = useCallback(() => {
    if (!newFolderName.trim()) return;
    createFolder(newFolderName.trim());
    setNewFolderName("");
    setShowCreateFolder(false);
    refresh();
  }, [newFolderName, refresh]);

  const handleRenameFolder = useCallback(
    (id: string) => {
      if (!renameValue.trim()) return;
      renameFolder(id, renameValue.trim());
      setRenamingFolder(null);
      setRenameValue("");
      refresh();
    },
    [renameValue, refresh],
  );

  const handleDeleteFolder = useCallback(
    (id: string) => {
      deleteFolder(id);
      if (activeFolderId === id) setActiveFolderId(null);
      refresh();
    },
    [activeFolderId, refresh],
  );

  // ── Prompt actions ────────────────────────────────────────────────────

  const handleCreatePrompt = useCallback(() => {
    if (!newPromptTitle.trim()) return;
    createPrompt(newPromptTitle.trim(), newPromptContent, activeFolderId);
    setNewPromptTitle("");
    setNewPromptContent("");
    setShowCreatePrompt(false);
    refresh();
  }, [newPromptTitle, newPromptContent, activeFolderId, refresh]);

  const handleDuplicate = useCallback(
    (id: string) => {
      duplicatePrompt(id);
      setContextMenu(null);
      refresh();
    },
    [refresh],
  );

  const handleDelete = useCallback(
    (id: string) => {
      deletePrompt(id);
      if (selectedPrompt === id) setSelectedPrompt(null);
      setContextMenu(null);
      refresh();
    },
    [selectedPrompt, refresh],
  );

  const handleToggleFavorite = useCallback(
    (id: string) => {
      toggleFavorite(id);
      setContextMenu(null);
      refresh();
    },
    [refresh],
  );

  const handleRenameSubmit = useCallback(
    (id: string) => {
      if (!renameValue.trim()) return;
      updatePrompt(id, { title: renameValue.trim() });
      setEditingTitle(null);
      setRenameValue("");
      refresh();
    },
    [renameValue, refresh],
  );

  // ── Insert into chat ──────────────────────────────────────────────────

  const handleInsert = useCallback(
    (prompt: Prompt) => {
      if (!onInsert) return;
      const vars = prompt.content.match(/\{\{(\w+)\}\}/g);
      if (vars && vars.length > 0) {
        // Show variable modal first
        setVariableModal({ prompt });
      } else {
        markUsed(prompt.id);
        onInsert(prompt.content);
        refresh();
      }
    },
    [onInsert, refresh],
  );

  const handleVariableConfirm = useCallback(
    (filledContent: string) => {
      if (!variableModal || !onInsert) return;
      markUsed(variableModal.prompt.id);
      onInsert(filledContent);
      setVariableModal(null);
      refresh();
    },
    [variableModal, onInsert, refresh],
  );

  // ── Select prompt for editing ─────────────────────────────────────────

  const handleSelectPrompt = useCallback((id: string) => {
    setSelectedPrompt((prev) => (prev === id ? null : id));
  }, []);

  // ── Render ────────────────────────────────────────────────────────────

  return (
    <div className="h-full flex flex-col">
      {/* Search + Sort bar */}
      <div className="px-4 py-3 border-b border-[rgba(255,255,255,0.06)] space-y-2">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[#4a4a4a]" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => handleSearchChange(e.target.value)}
            placeholder={searchPlaceholder}
            className="w-full bg-[#050505] border border-[rgba(255,255,255,0.06)] rounded-lg pl-9 pr-3 py-2 text-xs text-white placeholder:text-[#4a4a4a] focus:outline-none focus:border-[rgba(255,255,255,0.15)] transition-colors"
          />
          {searchQuery && (
            <button
              onClick={() => handleSearchChange("")}
              className="absolute right-2 top-1/2 -translate-y-1/2 text-[#4a4a4a] hover:text-white"
            >
              <X className="w-3 h-3" />
            </button>
          )}
        </div>

        <div className="flex items-center gap-2">
          {/* Sort */}
          <div className="relative group">
            <button className="flex items-center gap-1 px-2 py-1 rounded-md text-[10px] text-[#9A9A9A] hover:text-white hover:bg-[rgba(255,255,255,0.04)] transition-all">
              <ArrowUpDown className="w-3 h-3" />
              {sortMode === "recent"
                ? "Recent"
                : sortMode === "alphabetical"
                  ? "A-Z"
                  : "Newest"}
            </button>
            <div className="absolute top-full left-0 mt-1 w-32 bg-[#1a1a1a] border border-[rgba(255,255,255,0.1)] rounded-lg shadow-2xl overflow-hidden hidden group-hover:block z-40">
              {[
                { mode: "recent" as const, label: "Recently Used" },
                { mode: "alphabetical" as const, label: "Alphabetical" },
                { mode: "created" as const, label: "Created Date" },
              ].map((opt) => (
                <button
                  key={opt.mode}
                  onClick={() => setSortMode(opt.mode)}
                  className={`w-full text-left px-3 py-2 text-xs transition-colors ${
                    sortMode === opt.mode
                      ? "text-white bg-[rgba(255,255,255,0.06)]"
                      : "text-[#9A9A9A] hover:text-white"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Favorites filter */}
          <button
            onClick={() => setFavoritesOnly(!favoritesOnly)}
            className={`flex items-center gap-1 px-2 py-1 rounded-md text-[10px] transition-all ${
              favoritesOnly
                ? "text-amber-400 bg-[rgba(245,158,11,0.08)]"
                : "text-[#9A9A9A] hover:text-white"
            }`}
          >
            <Star className="w-3 h-3" />
            Favorites
          </button>

          <div className="flex-1" />

          <span className="text-[10px] text-[#4a4a4a]">
            {prompts.length}
          </span>
        </div>
      </div>

      {/* Folder tree (non-compact mode) */}
      {!compact && (
        <div className="border-b border-[rgba(255,255,255,0.06)]">
          <div className="px-4 py-2 flex items-center justify-between">
            <span className="text-[10px] text-[#4a4a4a] uppercase tracking-wider">
              Folders
            </span>
            <button
              onClick={() => setShowCreateFolder(true)}
              className="w-5 h-5 flex items-center justify-center rounded text-[#4a4a4a] hover:text-white hover:bg-[rgba(255,255,255,0.06)] transition-all"
              aria-label="Create folder"
            >
              <FolderPlus className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="px-2 pb-2 space-y-0.5">
            {/* All prompts */}
            <button
              onClick={() => setActiveFolderId(null)}
              className={`w-full text-left px-3 py-1.5 rounded-md text-xs flex items-center gap-2 transition-all ${
                activeFolderId === null
                  ? "bg-[rgba(255,255,255,0.06)] text-white"
                  : "text-[#9A9A9A] hover:text-white hover:bg-[rgba(255,255,255,0.03)]"
              }`}
            >
              <FileText className="w-3.5 h-3.5 opacity-50" />
              <span className="flex-1">All Prompts</span>
              <span className="text-[10px] text-[#4a4a4a]">
                {folders.reduce(
                  (sum, f) => sum + f.promptCount,
                  getPrompts({ query: "", folderId: null, sort: "recent", favoritesOnly: false }).length,
                )}
              </span>
            </button>

            {/* Folder list */}
            {folders.map((folder) => (
              <div key={folder.id} className="group">
                {renamingFolder === folder.id ? (
                  <div className="px-3 py-1">
                    <input
                      type="text"
                      value={renameValue}
                      onChange={(e) => setRenameValue(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") handleRenameFolder(folder.id);
                        if (e.key === "Escape") setRenamingFolder(null);
                      }}
                      onBlur={() => handleRenameFolder(folder.id)}
                      className="w-full bg-[#050505] border border-[rgba(255,255,255,0.1)] rounded px-2 py-1 text-xs text-white focus:outline-none focus:border-[rgba(255,255,255,0.2)]"
                      autoFocus
                    />
                  </div>
                ) : (
                  <button
                    onClick={() => setActiveFolderId(folder.id)}
                    className={`w-full text-left px-3 py-1.5 rounded-md text-xs flex items-center gap-2 transition-all ${
                      activeFolderId === folder.id
                        ? "bg-[rgba(255,255,255,0.06)] text-white"
                        : "text-[#9A9A9A] hover:text-white hover:bg-[rgba(255,255,255,0.03)]"
                    }`}
                  >
                    <Folder className="w-3.5 h-3.5 opacity-50" />
                    <span className="flex-1 truncate">{folder.name}</span>
                    <span className="text-[10px] text-[#4a4a4a]">
                      {folder.promptCount}
                    </span>
                    <div className="hidden group-hover:flex items-center gap-0.5">
                      <span
                        onClick={(e) => {
                          e.stopPropagation();
                          setRenamingFolder(folder.id);
                          setRenameValue(folder.name);
                        }}
                        className="w-4 h-4 flex items-center justify-center rounded text-[#4a4a4a] hover:text-white cursor-pointer"
                      >
                        <Pencil className="w-3 h-3" />
                      </span>
                      <span
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeleteFolder(folder.id);
                        }}
                        className="w-4 h-4 flex items-center justify-center rounded text-[#4a4a4a] hover:text-red-400 cursor-pointer"
                      >
                        <Trash2 className="w-3 h-3" />
                      </span>
                    </div>
                  </button>
                )}
              </div>
            ))}

            {/* Inline create folder */}
            {showCreateFolder && (
              <div className="px-3 py-1">
                <input
                  type="text"
                  value={newFolderName}
                  onChange={(e) => setNewFolderName(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") handleCreateFolder();
                    if (e.key === "Escape") setShowCreateFolder(false);
                  }}
                  onBlur={handleCreateFolder}
                  placeholder="Folder name…"
                  className="w-full bg-[#050505] border border-[rgba(255,255,255,0.1)] rounded px-2 py-1 text-xs text-white placeholder:text-[#4a4a4a] focus:outline-none focus:border-[rgba(255,255,255,0.2)]"
                  autoFocus
                />
              </div>
            )}
          </div>
        </div>
      )}

      {/* Recently used */}
      {showRecent && recentPrompts.length > 0 && !activeFolderId && !searchQuery && !favoritesOnly && (
        <div className="px-4 pt-3 pb-2">
          <div className="flex items-center gap-2 mb-2">
            <Clock className="w-3 h-3 text-[#4a4a4a]" />
            <span className="text-[10px] text-[#4a4a4a] uppercase tracking-wider">
              Recently Used
            </span>
          </div>
          <div className="space-y-1">
            {recentPrompts.slice(0, 3).map((prompt) => (
              <button
                key={prompt.id}
                onClick={() => handleSelectPrompt(prompt.id)}
                className="w-full text-left px-3 py-2 rounded-lg bg-[rgba(255,255,255,0.02)] border border-[rgba(255,255,255,0.04)] hover:border-[rgba(255,255,255,0.1)] transition-all group"
              >
                <div className="flex items-center gap-2">
                  <Sparkles className="w-3 h-3 text-amber-400/60 flex-shrink-0" />
                  <span className="text-xs text-white truncate flex-1">
                    {prompt.title}
                  </span>
                  {onInsert && (
                    <span
                      onClick={(e) => {
                        e.stopPropagation();
                        handleInsert(prompt);
                      }}
                      className="opacity-0 group-hover:opacity-100 text-[10px] text-[#9A9A9A] hover:text-white px-1.5 py-0.5 rounded bg-[rgba(255,255,255,0.06)] transition-all"
                    >
                      Insert
                    </span>
                  )}
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Prompt list */}
      <div className="flex-1 overflow-y-auto px-4 py-3">
        {prompts.length === 0 && (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <FileText className="w-10 h-10 text-[rgba(255,255,255,0.06)] mb-3" />
            <p className="text-xs text-[#4a4a4a]">
              {searchQuery
                ? "No prompts match your search"
                : "No prompts yet"}
            </p>
            <button
              onClick={() => setShowCreatePrompt(true)}
              className="mt-3 flex items-center gap-1.5 px-3 py-1.5 text-xs text-white bg-[rgba(255,255,255,0.06)] rounded-lg hover:bg-[rgba(255,255,255,0.1)] transition-all"
            >
              <Plus className="w-3 h-3" />
              Create prompt
            </button>
          </div>
        )}

        <div className="space-y-1">
          {prompts.map((prompt) => (
            <div key={prompt.id}>
              <button
                onClick={() => handleSelectPrompt(prompt.id)}
                className={`w-full text-left px-3 py-2.5 rounded-lg border transition-all ${
                  selectedPrompt === prompt.id
                    ? "bg-[rgba(255,255,255,0.04)] border-[rgba(255,255,255,0.12)]"
                    : "bg-transparent border-transparent hover:bg-[rgba(255,255,255,0.02)] hover:border-[rgba(255,255,255,0.06)]"
                }`}
              >
                <div className="flex items-center gap-2">
                  <div className="flex-1 min-w-0">
                    {editingTitle === prompt.id ? (
                      <input
                        type="text"
                        value={renameValue}
                        onChange={(e) => setRenameValue(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") handleRenameSubmit(prompt.id);
                          if (e.key === "Escape") setEditingTitle(null);
                        }}
                        onBlur={() => handleRenameSubmit(prompt.id)}
                        className="w-full bg-[#050505] border border-[rgba(255,255,255,0.1)] rounded px-2 py-0.5 text-xs text-white focus:outline-none"
                        autoFocus
                        onClick={(e) => e.stopPropagation()}
                      />
                    ) : (
                      <div className="flex items-center gap-2">
                        {searchQuery ? (
                          <Highlight
                            text={prompt.title}
                            query={searchQuery}
                            className="bg-[rgba(255,255,255,0.08)]"
                          />
                        ) : (
                          <span className="text-xs text-white truncate">
                            {prompt.title}
                          </span>
                        )}
                        {prompt.isFavorite && (
                          <Star className="w-3 h-3 text-amber-400 flex-shrink-0" />
                        )}
                      </div>
                    )}
                    <p className="text-[10px] text-[#4a4a4a] mt-0.5 truncate">
                      {prompt.content.slice(0, 80)}
                      {prompt.content.length > 80 ? "…" : ""}
                    </p>
                  </div>

                  {/* Action buttons */}
                  <div className="flex items-center gap-0.5 flex-shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
                    {onInsert && (
                      <span
                        onClick={(e) => {
                          e.stopPropagation();
                          handleInsert(prompt);
                        }}
                        className="px-2 py-1 text-[10px] text-white bg-white/10 rounded-md hover:bg-white/20 transition-all"
                      >
                        Insert
                      </span>
                    )}
                    <span
                      onClick={(e) => {
                        e.stopPropagation();
                        setContextMenu({
                          x: e.clientX,
                          y: e.clientY,
                          promptId: prompt.id,
                        });
                      }}
                      className="w-6 h-6 flex items-center justify-center rounded text-[#4a4a4a] hover:text-white hover:bg-[rgba(255,255,255,0.06)] transition-all"
                    >
                      <MoreHorizontal className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </div>
              </button>

              {/* Expanded editor */}
              {selectedPrompt === prompt.id && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="px-3 pb-3"
                >
                  <EditablePromptCard
                    prompt={prompt}
                    onUpdate={() => refresh()}
                    onDelete={() => handleDelete(prompt.id)}
                    onDuplicate={() => handleDuplicate(prompt.id)}
                    onInsert={onInsert ? () => handleInsert(prompt) : undefined}
                  />
                </motion.div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Create prompt bar */}
      {showCreatePrompt && (
        <div className="border-t border-[rgba(255,255,255,0.06)] px-4 py-3 bg-[#050505]">
          <div className="space-y-2">
            <input
              type="text"
              value={newPromptTitle}
              onChange={(e) => setNewPromptTitle(e.target.value)}
              placeholder="Prompt title…"
              className="w-full bg-[#0D0D0D] border border-[rgba(255,255,255,0.08)] rounded-lg px-3 py-2 text-sm text-white placeholder:text-[#4a4a4a] focus:outline-none focus:border-[rgba(255,255,255,0.2)] transition-colors"
              autoFocus
            />
            <PromptEditor
              content={newPromptContent}
              onChange={setNewPromptContent}
              placeholder="Write your prompt…"
            />
            <div className="flex items-center justify-between">
              <button
                onClick={() => {
                  setShowCreatePrompt(false);
                  setNewPromptTitle("");
                  setNewPromptContent("");
                }}
                className="text-xs text-[#9A9A9A] hover:text-white transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleCreatePrompt}
                disabled={!newPromptTitle.trim()}
                className="px-4 py-1.5 text-xs bg-white text-[#050505] rounded-lg hover:bg-[rgba(255,255,255,0.9)] transition-all font-medium disabled:opacity-30"
              >
                Save Prompt
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Floating create button */}
      {!showCreatePrompt && (
        <div className="px-4 py-3 border-t border-[rgba(255,255,255,0.06)]">
          <button
            onClick={() => setShowCreatePrompt(true)}
            className="w-full flex items-center justify-center gap-2 px-4 py-2.5 text-xs text-white border border-dashed border-[rgba(255,255,255,0.12)] rounded-lg hover:border-[rgba(255,255,255,0.25)] hover:bg-[rgba(255,255,255,0.02)] transition-all"
          >
            <Plus className="w-3.5 h-3.5" />
            New Prompt
          </button>
        </div>
      )}

      {/* Context menu */}
      <AnimatePresence>
        {contextMenu && (
          <ContextMenuContent
            x={contextMenu.x}
            y={contextMenu.y}
            promptId={contextMenu.promptId}
            prompts={prompts}
            onToggleFavorite={handleToggleFavorite}
            onDuplicate={handleDuplicate}
            onDelete={handleDelete}
            onRenameStart={(id: string, title: string) => {
              setEditingTitle(id);
              setRenameValue(title);
            }}
            onClose={() => setContextMenu(null)}
          />
        )}
      </AnimatePresence>

      {/* Variable modal */}
      <VariableModal
        key={variableModal?.prompt.id ?? "none"}
        isOpen={variableModal !== null}
        promptTitle={variableModal?.prompt.title ?? ""}
        promptContent={variableModal?.prompt.content ?? ""}
        onConfirm={handleVariableConfirm}
        onCancel={() => setVariableModal(null)}
      />
    </div>
  );
}

// ── Editable Prompt Card (expanded view) ─────────────────────────────────

function EditablePromptCard({
  prompt,
  onUpdate,
  onDelete,
  onDuplicate,
  onInsert,
}: {
  prompt: Prompt;
  onUpdate: () => void;
  onDelete: () => void;
  onDuplicate: () => void;
  onInsert?: () => void;
}) {
  const [content, setContent] = useState(prompt.content);

  const handleSave = useCallback(() => {
    updatePrompt(prompt.id, { content });
    onUpdate();
  }, [prompt.id, content, onUpdate]);

  // Revert if user cancels
  const handleRevert = useCallback(() => {
    setContent(prompt.content);
  }, [prompt.content]);

  const hasChanges = content !== prompt.content;

  return (
    <div className="mt-2 p-3 bg-[#0D0D0D] border border-[rgba(255,255,255,0.08)] rounded-lg space-y-2">
      <PromptEditor content={content} onChange={setContent} />

      <div className="flex items-center justify-between pt-1">
        <div className="flex items-center gap-1.5">
          {onInsert && (
            <button
              onClick={onInsert}
              className="px-3 py-1 text-[10px] bg-white text-[#050505] rounded-md hover:bg-[rgba(255,255,255,0.9)] transition-all font-medium"
            >
              Insert
            </button>
          )}
          <button
            onClick={onDuplicate}
            className="px-3 py-1 text-[10px] text-[#9A9A9A] border border-[rgba(255,255,255,0.08)] rounded-md hover:text-white hover:border-[rgba(255,255,255,0.2)] transition-all"
          >
            Duplicate
          </button>
          <button
            onClick={onDelete}
            className="px-3 py-1 text-[10px] text-[#9A9A9A] border border-[rgba(255,255,255,0.08)] rounded-md hover:text-red-400 hover:border-red-400/30 transition-all"
          >
            Delete
          </button>
        </div>

        {hasChanges && (
          <div className="flex items-center gap-1.5">
            <button
              onClick={handleRevert}
              className="px-2 py-1 text-[10px] text-[#9A9A9A] hover:text-white transition-colors"
            >
              Revert
            </button>
            <button
              onClick={handleSave}
              className="px-3 py-1 text-[10px] bg-[rgba(255,255,255,0.1)] text-white rounded-md hover:bg-[rgba(255,255,255,0.15)] transition-all flex items-center gap-1"
            >
              <Check className="w-3 h-3" />
              Save
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

// ── Context Menu Sub-Component ─────────────────────────────────────

interface ContextMenuContentProps {
  x: number;
  y: number;
  promptId: string;
  prompts: Prompt[];
  onToggleFavorite: (id: string) => void;
  onDuplicate: (id: string) => void;
  onDelete: (id: string) => void;
  onRenameStart: (id: string, title: string) => void;
  onClose: () => void;
}

function ContextMenuContent({
  x,
  y,
  promptId,
  prompts,
  onToggleFavorite,
  onDuplicate,
  onDelete,
  onRenameStart,
  onClose,
}: ContextMenuContentProps) {
  const items = [
    {
      label: "Favorite",
      icon: Star,
      action: () => onToggleFavorite(promptId),
    },
    {
      label: "Rename",
      icon: Pencil,
      action: () => {
        const p = prompts.find((pr) => pr.id === promptId);
        if (p) {
          onRenameStart(p.id, p.title);
        }
        onClose();
      },
    },
    {
      label: "Duplicate",
      icon: Copy,
      action: () => onDuplicate(promptId),
    },
    {
      label: "Delete",
      icon: Trash2,
      action: () => onDelete(promptId),
      danger: true,
    },
  ] as const;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className="fixed z-50 w-40 bg-[#1a1a1a] border border-[rgba(255,255,255,0.1)] rounded-lg shadow-2xl overflow-hidden"
      style={{ left: x, top: y }}
    >
      {items.map((item) => (
        <button
          key={item.label}
          onClick={item.action}
          className={`w-full text-left px-3 py-2 text-xs flex items-center gap-2 transition-colors ${
            (item as { danger?: boolean }).danger
              ? "text-red-400 hover:bg-red-500/10"
              : "text-[#9A9A9A] hover:text-white hover:bg-[rgba(255,255,255,0.06)]"
          }`}
        >
          <item.icon className="w-3.5 h-3.5" />
          {item.label}
        </button>
      ))}
    </motion.div>
  );
}
