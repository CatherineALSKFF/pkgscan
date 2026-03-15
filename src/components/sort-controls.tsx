"use client";

export type SortOption = "name" | "downloads" | "health" | "size";

interface SortControlsProps {
  sortBy: SortOption;
  onSortChange: (sort: SortOption) => void;
  packageCount: number;
}

const sortOptions: { value: SortOption; label: string }[] = [
  { value: "name", label: "Name" },
  { value: "downloads", label: "Downloads" },
  { value: "health", label: "Health" },
  { value: "size", label: "Size" },
];

export default function SortControls({
  sortBy,
  onSortChange,
  packageCount,
}: SortControlsProps) {
  return (
    <div className="flex items-center justify-between mb-4">
      <p className="text-sm text-zinc-400">
        {packageCount} package{packageCount !== 1 ? "s" : ""} found
      </p>
      <div className="flex items-center gap-2">
        <span className="text-xs text-zinc-500">Sort by</span>
        <div className="flex gap-1">
          {sortOptions.map((option) => (
            <button
              key={option.value}
              onClick={() => onSortChange(option.value)}
              className={`px-3 py-1 text-xs rounded-md font-medium transition-colors ${
                sortBy === option.value
                  ? "bg-blue-600 text-white"
                  : "bg-zinc-700 text-zinc-300 hover:bg-zinc-600"
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
