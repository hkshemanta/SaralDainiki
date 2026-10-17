import { Search } from "lucide-react";
import { useApp } from "@/contexts/AppContext";

interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
}

export function SearchBar({ value, onChange }: SearchBarProps) {
  const { t } = useApp();

  return (
    <div className="relative group">
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={t("search.placeholder")}
        className="w-full h-11 pl-4 pr-12 rounded-xl bg-surface/80 border border-border/30 text-foreground text-sm placeholder:text-muted-foreground/60 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary/40 focus:bg-card transition-all duration-200"
      />
      <button className="absolute right-1 top-1 w-9 h-9 flex items-center justify-center rounded-[10px] bg-primary shadow-md active:scale-90 transition-transform duration-150">
        <Search className="w-4 h-4 text-primary-foreground" strokeWidth={2.2} />
      </button>
    </div>
  );
}
