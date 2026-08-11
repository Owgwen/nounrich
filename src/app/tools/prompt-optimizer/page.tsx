"use client";

import { useState, useCallback, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Copy,
  Download,
  Trash2,
  Sparkles,
  Check,
  AlertCircle,
  FileText,
  Hash,
  Target,
  Layers,
  Zap,
  type LucideProps,
} from "lucide-react";

// ============================================================================
// OPTIMIZATION ENGINE - Local, no API calls
// ============================================================================

const MODELS = [
  { id: "gpt-5.5", name: "GPT-5.5", description: "Advanced reasoning, structured outputs" },
  { id: "claude-opus", name: "Claude Opus", description: "Nuanced understanding, detailed analysis" },
  { id: "gemini", name: "Gemini", description: "Multimodal, creative synthesis" },
  { id: "deepseek", name: "DeepSeek", description: "Code-specialized, technical precision" },
  { id: "qwen", name: "Qwen", description: "Multilingual, balanced reasoning" },
  { id: "kimi", name: "Kimi", description: "Long-context, document analysis" },
];

const STYLES = [
  { id: "general", name: "General", description: "Balanced optimization for any task" },
  { id: "coding", name: "Coding", description: "Technical precision, code examples" },
  { id: "research", name: "Research", description: "Academic rigor, citations, methodology" },
  { id: "marketing", name: "Marketing", description: "Persuasive, audience-focused, CTAs" },
  { id: "creative", name: "Creative", description: "Imaginative, expressive, storytelling" },
  { id: "ai-agent", name: "AI Agent", description: "Autonomous execution, tool use, workflows" },
];

// Model-specific optimization patterns
const MODEL_PATTERNS: Record<string, { prefix: string; suffix: string; focus: string[] }> = {
  "gpt-5.5": {
    prefix: "You are an expert assistant with advanced reasoning capabilities. ",
    suffix: "\n\nProvide your response with clear structure, logical flow, and precise language. If the task involves multiple steps, break it down systematically.",
    focus: ["structured output", "step-by-step reasoning", "explicit instructions", "clear formatting"],
  },
  "claude-opus": {
    prefix: "You are a thoughtful AI assistant with deep analytical capabilities. ",
    suffix: "\n\nTake time to consider nuances and edge cases. Provide comprehensive analysis while maintaining clarity and coherence throughout your response.",
    focus: ["nuanced analysis", "comprehensive coverage", "thoughtful consideration", "balanced perspective"],
  },
  "gemini": {
    prefix: "You are a creative and versatile AI assistant capable of multimodal thinking. ",
    suffix: "\n\nSynthesize information creatively and consider multiple perspectives. Use vivid language and make connections across domains when relevant.",
    focus: ["creative synthesis", "multimodal thinking", "cross-domain connections", "innovative approaches"],
  },
  "deepseek": {
    prefix: "You are a technical expert with deep programming and systems knowledge. ",
    suffix: "\n\nPrioritize technical accuracy, provide code examples where applicable, and explain implementation details clearly. Consider edge cases and performance implications.",
    focus: ["technical precision", "code examples", "implementation details", "performance considerations"],
  },
  "qwen": {
    prefix: "You are a knowledgeable AI assistant with strong reasoning and multilingual capabilities. ",
    suffix: "\n\nProvide balanced, well-reasoned responses. When appropriate, consider cultural context and provide explanations accessible to diverse audiences.",
    focus: ["balanced reasoning", "clarity", "cultural awareness", "accessible explanations"],
  },
  "kimi": {
    prefix: "You are an AI assistant specialized in long-context understanding and document analysis. ",
    suffix: "\n\nLeverage your ability to process extensive context. Reference specific details when available and maintain coherence across long-form responses.",
    focus: ["context awareness", "detailed references", "coherent long-form", "document synthesis"],
  },
};

// Style-specific transformation rules
const STYLE_RULES: Record<string, { additions: string[]; modifiers: string[]; outputFormat: string }> = {
  general: {
    additions: [
      "Provide clear, actionable information.",
      "Balance depth with accessibility.",
      "Use examples to illustrate key points.",
    ],
    modifiers: ["clarify ambiguous terms", "add relevant context", "structure logically"],
    outputFormat: "Organized paragraphs with clear topic sentences.",
  },
  coding: {
    additions: [
      "Include working code examples with comments.",
      "Explain the logic behind each implementation choice.",
      "Mention potential pitfalls and how to avoid them.",
      "Consider performance, security, and maintainability.",
    ],
    modifiers: ["add type signatures", "include error handling", "provide test cases"],
    outputFormat: "Code blocks with language specification, followed by explanation.",
  },
  research: {
    additions: [
      "Cite relevant sources and methodologies.",
      "Distinguish between facts, theories, and hypotheses.",
      "Acknowledge limitations and areas for future research.",
      "Use precise academic language.",
    ],
    modifiers: ["add citations", "specify methodology", "include limitations"],
    outputFormat: "Structured sections: Background, Methodology, Findings, Limitations, Conclusion.",
  },
  marketing: {
    additions: [
      "Focus on benefits and value propositions.",
      "Include compelling calls-to-action.",
      "Address pain points and objections.",
      "Use persuasive, emotionally resonant language.",
    ],
    modifiers: ["add CTAs", "emphasize benefits", "create urgency"],
    outputFormat: "Engaging headline, benefit-focused body, strong CTA.",
  },
  creative: {
    additions: [
      "Use vivid, sensory language.",
      "Employ metaphors and analogies.",
      "Create emotional resonance.",
      "Experiment with structure and voice.",
    ],
    modifiers: ["enhance imagery", "vary sentence rhythm", "add emotional depth"],
    outputFormat: "Expressive, flowing narrative with creative flourishes.",
  },
  "ai-agent": {
    additions: [
      "Define clear goals and success criteria.",
      "Specify available tools and capabilities.",
      "Include decision-making frameworks.",
      "Add error handling and fallback strategies.",
    ],
    modifiers: ["add tool specifications", "define workflows", "include validation steps"],
    outputFormat: "Goal → Tools → Steps → Validation → Output structure.",
  },
};

// Quality assessment criteria
const QUALITY_CRITERIA = [
  { name: "Clarity", weight: 0.2, check: (text: string) => text.split(".").length > 2 && text.length > 50 },
  { name: "Specificity", weight: 0.2, check: (text: string) => /[0-9]+|specific|explicit|define|must|should/i.test(text) },
  { name: "Context", weight: 0.15, check: (text: string) => /given|context|background|assume|consider/i.test(text) },
  { name: "Output Format", weight: 0.15, check: (text: string) => /output|format|structure|return|provide/i.test(text) },
  { name: "Constraints", weight: 0.15, check: (text: string) => /limit|maximum|minimum|avoid|exclude|only/i.test(text) },
  { name: "Examples", weight: 0.15, check: (text: string) => /example|such as|for instance|like/i.test(text) },
];

function estimateTokens(text: string): number {
  // Approximate: 1 token ≈ 4 characters for English
  return Math.ceil(text.length / 4);
}

function countWords(text: string): number {
  return text.trim() ? text.trim().split(/\s+/).length : 0;
}

function calculateQualityScore(text: string): number {
  let score = 0;
  QUALITY_CRITERIA.forEach((criterion) => {
    if (criterion.check(text)) {
      score += criterion.weight;
    }
  });
  return Math.round(score * 100);
}

function optimizePrompt(input: string, modelId: string, styleId: string): string {
  if (!input.trim()) return "";

  const model = MODEL_PATTERNS[modelId] || MODEL_PATTERNS["gpt-5.5"];
  const style = STYLE_RULES[styleId] || STYLE_RULES["general"];

  // Step 1: Clean and normalize input
  let optimized = input.trim();

  // Step 2: Add model-specific prefix
  optimized = model.prefix + optimized;

  // Step 3: Enhance with style-specific additions
  const additions = style.additions.join(" ");
  optimized = optimized + " " + additions;

  // Step 4: Add explicit objective if missing
  if (!/^(create|write|generate|analyze|explain|describe|build|develop|design|implement)/i.test(input)) {
    optimized = "Your task is to: " + optimized;
  }

  // Step 5: Add output format specification
  optimized = optimized + `\n\nExpected Output: ${style.outputFormat}`;

  // Step 6: Add model-specific suffix
  optimized = optimized + model.suffix;

  // Step 7: Add quality improvements
  const improvements = [
    "Ensure the response is well-organized and easy to follow.",
    "Use appropriate formatting (headings, lists, code blocks) to enhance readability.",
  ];

  if (styleId === "coding") {
    improvements.push("All code should be production-ready with proper error handling.");
  } else if (styleId === "research") {
    improvements.push("Maintain academic rigor and objectivity throughout.");
  } else if (styleId === "marketing") {
    improvements.push("Keep the tone engaging and action-oriented.");
  }

  optimized = optimized + "\n\nQuality Guidelines:\n" + improvements.map((i) => "- " + i).join("\n");

  // Step 8: Reduce ambiguity by adding clarifying instructions
  optimized = optimized + "\n\nNote: If any aspect of this task is unclear, make reasonable assumptions and state them explicitly in your response.";

  return optimized;
}

// ============================================================================
// UI COMPONENTS
// ============================================================================

function Toast({ message, type, onClose }: { message: string; type: "success" | "error"; onClose: () => void }) {
  useEffect(() => {
    const timer = setTimeout(onClose, 3000);
    return () => clearTimeout(timer);
  }, [onClose]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 50, scale: 0.9 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 20, scale: 0.9 }}
      className={`fixed bottom-8 left-1/2 -translate-x-1/2 px-6 py-3 rounded-lg shadow-2xl flex items-center gap-3 z-50 ${
        type === "success" ? "bg-[#1a1a1a] border border-[rgba(255,255,255,0.1)]" : "bg-red-900/20 border border-red-500/30"
      }`}
    >
      {type === "success" ? (
        <Check className="w-5 h-5 text-green-400" />
      ) : (
        <AlertCircle className="w-5 h-5 text-red-400" />
      )}
      <span className="text-sm text-white">{message}</span>
    </motion.div>
  );
}

function StatBadge({ icon: Icon, label, value, color = "text-[#9A9A9A]" }: { icon: React.ComponentType<LucideProps>; label: string; value: string | number; color?: string }) {
  return (
    <div className="flex items-center gap-2 text-xs">
      <Icon className={`w-4 h-4 ${color}`} />
      <span className="text-[#9A9A9A]">{label}:</span>
      <span className="text-white font-medium">{value}</span>
    </div>
  );
}

export default function PromptOptimizer() {
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");
  const [selectedModel, setSelectedModel] = useState("gpt-5.5");
  const [selectedStyle, setSelectedStyle] = useState("general");
  const [isOptimizing, setIsOptimizing] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: "success" | "error" } | null>(null);
  const [copied, setCopied] = useState(false);

  const inputWords = countWords(input);
  const inputTokens = estimateTokens(input);
  const inputQuality = calculateQualityScore(input);

  const outputWords = countWords(output);
  const outputTokens = estimateTokens(output);
  const outputQuality = calculateQualityScore(output);

  const handleOptimize = useCallback(() => {
    if (!input.trim()) {
      setToast({ message: "Please enter a prompt to optimize", type: "error" });
      return;
    }

    setIsOptimizing(true);

    // Simulate processing time for smooth UX
    setTimeout(() => {
      const result = optimizePrompt(input, selectedModel, selectedStyle);
      setOutput(result);
      setIsOptimizing(false);
      setToast({ message: "Prompt optimized successfully", type: "success" });
    }, 600);
  }, [input, selectedModel, selectedStyle]);

  const handleCopy = useCallback(async () => {
    if (!output) return;
    try {
      await navigator.clipboard.writeText(output);
      setCopied(true);
      setToast({ message: "Copied to clipboard", type: "success" });
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setToast({ message: "Failed to copy", type: "error" });
    }
  }, [output]);

  const handleDownload = useCallback(() => {
    if (!output) return;
    const blob = new Blob([output], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `optimized-prompt-${Date.now()}.txt`;
    a.click();
    URL.revokeObjectURL(url);
    setToast({ message: "Downloaded successfully", type: "success" });
  }, [output]);

  const handleClear = useCallback(() => {
    setInput("");
    setOutput("");
    setToast({ message: "Cleared", type: "success" });
  }, []);

  // Keyboard shortcut: Ctrl/Cmd + Enter
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
        e.preventDefault();
        handleOptimize();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleOptimize]);

  return (
    <div className="min-h-screen bg-[#050505] pt-20 pb-12">
      <div className="max-w-[1200px] mx-auto px-6 lg:px-12">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="mb-12"
        >
          <h1 className="text-4xl md:text-5xl font-light text-white mb-4 tracking-tight">
            Prompt Optimizer
          </h1>
          <p className="text-[#9A9A9A] text-lg font-light max-w-2xl">
            Transform your prompts into highly effective instructions. Select your target model and optimization style for best results.
          </p>
        </motion.div>

        {/* Main Grid */}
        <div className="grid lg:grid-cols-2 gap-8">
          {/* Input Section */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="space-y-6"
          >
            {/* Controls */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs text-[#9A9A9A] uppercase tracking-wider mb-2">
                  Target Model
                </label>
                <div className="relative">
                  <select
                    value={selectedModel}
                    onChange={(e) => setSelectedModel(e.target.value)}
                    className="w-full bg-[#0D0D0D] border border-[rgba(255,255,255,0.08)] rounded-lg px-4 py-3 text-white text-sm focus:outline-none focus:border-[rgba(255,255,255,0.2)] transition-colors appearance-none cursor-pointer pr-8"
                  >
                    {MODELS.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.name}
                      </option>
                    ))}
                  </select>
                  <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none">
                    <svg className="w-4 h-4 text-[#9A9A9A]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                  </div>
                </div>
              </div>
              <div>
                <label className="block text-xs text-[#9A9A9A] uppercase tracking-wider mb-2">
                  Optimization Style
                </label>
                <div className="relative">
                  <select
                    value={selectedStyle}
                    onChange={(e) => setSelectedStyle(e.target.value)}
                    className="w-full bg-[#0D0D0D] border border-[rgba(255,255,255,0.08)] rounded-lg px-4 py-3 text-white text-sm focus:outline-none focus:border-[rgba(255,255,255,0.2)] transition-colors appearance-none cursor-pointer pr-8"
                  >
                    {STYLES.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name}
                      </option>
                    ))}
                  </select>
                  <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none">
                    <svg className="w-4 h-4 text-[#9A9A9A]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                  </div>
                </div>
              </div>
            </div>

            {/* Input Area */}
            <div className="relative">
              <label className="block text-xs text-[#9A9A9A] uppercase tracking-wider mb-2">
                Your Prompt
              </label>
              <textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Paste your prompt here..."
                className="w-full h-64 bg-[#0D0D0D] border border-[rgba(255,255,255,0.08)] rounded-lg px-4 py-4 text-white text-sm focus:outline-none focus:border-[rgba(255,255,255,0.2)] transition-colors resize-none placeholder:text-[#4a4a4a]"
              />
              
              {/* Input Stats */}
              <div className="flex items-center gap-4 mt-3 text-xs">
                <StatBadge icon={FileText} label="Words" value={inputWords} />
                <StatBadge icon={Hash} label="Tokens" value={inputTokens} />
                <div className="flex items-center gap-2">
                  <Target className="w-4 h-4 text-[#9A9A9A]" />
                  <span className="text-[#9A9A9A]">Quality:</span>
                  <span className={`font-medium ${inputQuality >= 70 ? 'text-green-400' : inputQuality >= 40 ? 'text-yellow-400' : 'text-red-400'}`}>
                    {inputQuality}%
                  </span>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-3">
              <button
                onClick={handleOptimize}
                disabled={isOptimizing}
                className="flex-1 bg-white text-[#050505] px-6 py-3 rounded-lg text-sm font-medium tracking-wide hover:bg-[rgba(255,255,255,0.9)] transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                <Sparkles className={`w-4 h-4 ${isOptimizing ? 'animate-pulse' : ''}`} />
                {isOptimizing ? "Optimizing..." : "Optimize"}
              </button>
              <button
                onClick={handleClear}
                className="px-6 py-3 border border-[rgba(255,255,255,0.15)] rounded-lg text-sm text-[#9A9A9A] hover:text-white hover:border-[rgba(255,255,255,0.3)] transition-colors flex items-center gap-2"
              >
                <Trash2 className="w-4 h-4" />
                Clear
              </button>
            </div>

            {/* Keyboard Shortcut Hint */}
            <p className="text-xs text-[#4a4a4a] text-center">
              Press Ctrl + Enter to optimize
            </p>
          </motion.div>

          {/* Output Section */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="space-y-6"
          >
            {/* Output Area */}
            <div className="relative">
              <label className="block text-xs text-[#9A9A9A] uppercase tracking-wider mb-2">
                Optimized Prompt
              </label>
              <div className="w-full h-64 bg-[#0D0D0D] border border-[rgba(255,255,255,0.08)] rounded-lg px-4 py-4 text-white text-sm overflow-auto">
                {output ? (
                  <motion.pre
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="whitespace-pre-wrap font-sans text-sm leading-relaxed"
                  >
                    {output}
                  </motion.pre>
                ) : (
                  <div className="h-full flex items-center justify-center text-[#4a4a4a]">
                    <div className="text-center">
                      <Layers className="w-8 h-8 mx-auto mb-3 opacity-50" />
                      <p className="text-sm">Optimized prompt will appear here</p>
                    </div>
                  </div>
                )}
              </div>

              {/* Output Stats */}
              {output && (
                <div className="flex items-center gap-4 mt-3 text-xs">
                  <StatBadge icon={FileText} label="Words" value={outputWords} />
                  <StatBadge icon={Hash} label="Tokens" value={outputTokens} />
                  <div className="flex items-center gap-2">
                    <Target className="w-4 h-4 text-[#9A9A9A]" />
                    <span className="text-[#9A9A9A]">Quality:</span>
                    <span className={`font-medium ${outputQuality >= 70 ? 'text-green-400' : outputQuality >= 40 ? 'text-yellow-400' : 'text-red-400'}`}>
                      {outputQuality}%
                    </span>
                  </div>
                  {outputWords > inputWords && inputWords > 0 && (
                    <StatBadge icon={Zap} label="Improvement" value={`+${outputWords - inputWords} words`} color="text-green-400" />
                  )}
                </div>
              )}
            </div>

            {/* Output Actions */}
            <div className="flex gap-3">
              <button
                onClick={handleCopy}
                disabled={!output}
                className="flex-1 bg-[#1a1a1a] border border-[rgba(255,255,255,0.1)] text-white px-6 py-3 rounded-lg text-sm font-medium tracking-wide hover:bg-[#252525] transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {copied ? <Check className="w-4 h-4 text-green-400" /> : <Copy className="w-4 h-4" />}
                {copied ? "Copied" : "Copy"}
              </button>
              <button
                onClick={handleDownload}
                disabled={!output}
                className="px-6 py-3 bg-[#1a1a1a] border border-[rgba(255,255,255,0.1)] rounded-lg text-sm text-white hover:bg-[#252525] transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
              >
                <Download className="w-4 h-4" />
                Download
              </button>
            </div>
          </motion.div>
        </div>

        {/* Model & Style Info */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="mt-16 grid md:grid-cols-2 gap-8"
        >
          <div>
            <h3 className="text-sm text-white uppercase tracking-wider mb-4">Available Models</h3>
            <div className="space-y-2">
              {MODELS.map((model) => (
                <div
                  key={model.id}
                  className={`px-4 py-3 rounded-lg border transition-colors cursor-pointer ${
                    selectedModel === model.id
                      ? "border-[rgba(255,255,255,0.2)] bg-[#0D0D0D]"
                      : "border-[rgba(255,255,255,0.06)] hover:border-[rgba(255,255,255,0.1)]"
                  }`}
                  onClick={() => setSelectedModel(model.id)}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-white text-sm font-medium">{model.name}</span>
                    {selectedModel === model.id && <Check className="w-4 h-4 text-green-400" />}
                  </div>
                  <p className="text-[#9A9A9A] text-xs mt-1">{model.description}</p>
                </div>
              ))}
            </div>
          </div>

          <div>
            <h3 className="text-sm text-white uppercase tracking-wider mb-4">Optimization Styles</h3>
            <div className="space-y-2">
              {STYLES.map((style) => (
                <div
                  key={style.id}
                  className={`px-4 py-3 rounded-lg border transition-colors cursor-pointer ${
                    selectedStyle === style.id
                      ? "border-[rgba(255,255,255,0.2)] bg-[#0D0D0D]"
                      : "border-[rgba(255,255,255,0.06)] hover:border-[rgba(255,255,255,0.1)]"
                  }`}
                  onClick={() => setSelectedStyle(style.id)}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-white text-sm font-medium">{style.name}</span>
                    {selectedStyle === style.id && <Check className="w-4 h-4 text-green-400" />}
                  </div>
                  <p className="text-[#9A9A9A] text-xs mt-1">{style.description}</p>
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      </div>

      {/* Toast Notifications */}
      <AnimatePresence>
        {toast && (
          <Toast
            message={toast.message}
            type={toast.type}
            onClose={() => setToast(null)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}