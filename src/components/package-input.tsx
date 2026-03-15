"use client";

import { useCallback, useEffect, useRef, useState } from "react";

interface PackageInputProps {
  onSubmit: (input: string) => void;
  isLoading: boolean;
}

const EXAMPLE_PACKAGE_JSON = `{
  "dependencies": {
    "react": "^18.2.0",
    "next": "^14.0.0",
    "typescript": "^5.3.0"
  },
  "devDependencies": {
    "tailwindcss": "^3.4.0",
    "eslint": "^8.56.0"
  }
}`;

export default function PackageInput({
  onSubmit,
  isLoading,
}: PackageInputProps) {
  const [input, setInput] = useState("");
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [mode, setMode] = useState<"json" | "list">("json");

  const handleSubmit = useCallback(() => {
    const trimmed = input.trim();
    if (trimmed) {
      onSubmit(trimmed);
    }
  }, [input, onSubmit]);

  useEffect(() => {
    const ref = debounceRef;
    return () => {
      if (ref.current) {
        clearTimeout(ref.current);
      }
    };
  }, []);

  const handleInputChange = (value: string) => {
    setInput(value);
    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
    }
  };

  const handleLoadExample = () => {
    setInput(EXAMPLE_PACKAGE_JSON);
    setMode("json");
  };

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold text-zinc-100">Input</h2>
        <button
          onClick={handleLoadExample}
          className="text-xs text-blue-400 hover:text-blue-300 transition-colors"
        >
          Load example
        </button>
      </div>

      <div className="flex gap-2 mb-3">
        <button
          onClick={() => setMode("json")}
          className={`px-3 py-1.5 text-xs rounded-md font-medium transition-colors ${
            mode === "json"
              ? "bg-blue-600 text-white"
              : "bg-zinc-700 text-zinc-300 hover:bg-zinc-600"
          }`}
        >
          package.json
        </button>
        <button
          onClick={() => setMode("list")}
          className={`px-3 py-1.5 text-xs rounded-md font-medium transition-colors ${
            mode === "list"
              ? "bg-blue-600 text-white"
              : "bg-zinc-700 text-zinc-300 hover:bg-zinc-600"
          }`}
        >
          Package list
        </button>
      </div>

      <textarea
        value={input}
        onChange={(e) => handleInputChange(e.target.value)}
        placeholder={
          mode === "json"
            ? 'Paste your package.json content here...\n\n{\n  "dependencies": {\n    "react": "^18.2.0"\n  }\n}'
            : "Type package names, comma or newline separated...\n\nreact, next, typescript\ntailwindcss"
        }
        className="flex-1 w-full bg-zinc-900 border border-zinc-700 rounded-lg p-4 text-sm text-zinc-100 font-mono placeholder-zinc-500 resize-none focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent min-h-[300px]"
        spellCheck={false}
      />

      <button
        onClick={handleSubmit}
        disabled={isLoading || !input.trim()}
        className="mt-4 w-full py-2.5 px-4 bg-blue-600 hover:bg-blue-500 disabled:bg-zinc-700 disabled:text-zinc-500 text-white font-medium rounded-lg transition-colors text-sm"
      >
        {isLoading ? (
          <span className="flex items-center justify-center gap-2">
            <svg
              className="animate-spin h-4 w-4"
              viewBox="0 0 24 24"
              fill="none"
            >
              <circle
                className="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="4"
              />
              <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
              />
            </svg>
            Analyzing...
          </span>
        ) : (
          "Analyze Packages"
        )}
      </button>

      <p className="mt-3 text-xs text-zinc-500 leading-relaxed">
        Paste a full <code className="text-zinc-400">package.json</code> or just
        the dependency names separated by commas.
      </p>
    </div>
  );
}
