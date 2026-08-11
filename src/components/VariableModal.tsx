"use client";

// ============================================================================
// VariableModal — Modal dialog that appears when inserting a prompt that
// contains {{variables}}. Collects user input for each variable, then calls
// onConfirm with the filled values.
// ============================================================================

import { useState, useCallback, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, ArrowRight, Variable } from "lucide-react";
import { extractVariables, fillVariables } from "@/lib/prompt-store";

interface VariableModalProps {
  isOpen: boolean;
  promptTitle: string;
  promptContent: string;
  onConfirm: (filledContent: string) => void;
  onCancel: () => void;
}

export default function VariableModal({
  isOpen,
  promptTitle,
  promptContent,
  onConfirm,
  onCancel,
}: VariableModalProps) {
  const varNames = extractVariables(promptContent);
  const initialValues = Object.fromEntries(varNames.map((v) => [v, ""]));
  const [values, setValues] = useState<Record<string, string>>(initialValues);
  const inputRefs = useRef<(HTMLInputElement | HTMLTextAreaElement)[]>([]);

  // Focus first input on open
  useEffect(() => {
    if (isOpen && inputRefs.current[0]) {
      setTimeout(() => inputRefs.current[0]?.focus(), 100);
    }
  }, [isOpen]);

  const handleChange = useCallback(
    (name: string, value: string) => {
      setValues((prev) => ({ ...prev, [name]: value }));
    },
    [],
  );

  const handleConfirm = useCallback(() => {
    const filled = fillVariables(promptContent, values);
    onConfirm(filled);
  }, [promptContent, values, onConfirm]);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent, idx: number) => {
      if (e.key === "Enter" && !e.shiftKey) {
        e.preventDefault();
        if (idx < varNames.length - 1) {
          inputRefs.current[idx + 1]?.focus();
        } else {
          handleConfirm();
        }
      } else if (e.key === "Escape") {
        onCancel();
      }
    },
    [varNames.length, handleConfirm, onCancel],
  );

  if (!isOpen) return null;

  // Preview of the filled prompt
  const previewContent = fillVariables(promptContent, values);

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={onCancel}
          />

          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 10 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="relative w-full max-w-lg bg-[#0D0D0D] border border-[rgba(255,255,255,0.1)] rounded-2xl shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-[rgba(255,255,255,0.06)]">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-[rgba(245,158,11,0.1)] border border-[rgba(245,158,11,0.2)] flex items-center justify-center">
                  <Variable className="w-4 h-4 text-amber-400" />
                </div>
                <div>
                  <h2 className="text-sm font-medium text-white">Fill Variables</h2>
                  <p className="text-[10px] text-[#4a4a4a] mt-0.5">{promptTitle}</p>
                </div>
              </div>
              <button
                onClick={onCancel}
                className="w-7 h-7 flex items-center justify-center rounded-lg text-[#9A9A9A] hover:text-white hover:bg-[rgba(255,255,255,0.06)] transition-all"
                aria-label="Cancel"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Body */}
            <div className="px-6 py-5 space-y-4 max-h-[60vh] overflow-y-auto">
              {varNames.length === 0 ? (
                <p className="text-sm text-[#9A9A9A] text-center py-4">
                  This prompt has no variables to fill.
                </p>
              ) : (
                varNames.map((name, i) => (
                  <div key={name}>
                    <label className="block text-xs text-[#9A9A9A] uppercase tracking-wider mb-1.5">
                      <code className="font-mono text-amber-300/80">{`{{${name}}}`}</code>
                    </label>
                    <input
                      ref={(el) => {
                        inputRefs.current[i] = el!;
                      }}
                      type="text"
                      value={values[name]}
                      onChange={(e) => handleChange(name, e.target.value)}
                      onKeyDown={(e) => handleKeyDown(e, i)}
                      placeholder={`Enter ${name}…`}
                      className="w-full bg-[#050505] border border-[rgba(255,255,255,0.08)] rounded-lg px-4 py-2.5 text-sm text-white placeholder:text-[#4a4a4a] focus:outline-none focus:border-[rgba(255,255,255,0.2)] transition-colors"
                    />
                  </div>
                ))
              )}

              {/* Preview */}
              {varNames.length > 0 && (
                <div className="pt-3 border-t border-[rgba(255,255,255,0.06)]">
                  <p className="text-[10px] text-[#4a4a4a] uppercase tracking-wider mb-2">
                    Preview
                  </p>
                  <div className="bg-[#050505] rounded-lg px-4 py-3 text-xs text-[#9A9A9A] leading-relaxed whitespace-pre-wrap max-h-28 overflow-y-auto">
                    {previewContent}
                  </div>
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="flex items-center justify-between px-6 py-4 border-t border-[rgba(255,255,255,0.06)] bg-[#050505]">
              <p className="text-[10px] text-[#4a4a4a]">
                {varNames.length} variable{varNames.length !== 1 ? "s" : ""} &middot; Press Enter to jump to next
              </p>
              <div className="flex items-center gap-2">
                <button
                  onClick={onCancel}
                  className="px-4 py-2 text-xs text-[#9A9A9A] hover:text-white transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleConfirm}
                  className="px-5 py-2 text-xs bg-white text-[#050505] rounded-lg hover:bg-[rgba(255,255,255,0.9)] transition-all flex items-center gap-1.5 font-medium"
                >
                  Insert Prompt
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
