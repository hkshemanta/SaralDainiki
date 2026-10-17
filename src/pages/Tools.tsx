import { useState, useMemo } from "react";
import { getToolsByCategory, ToolCategory, tools, categories } from "@/lib/tools-data";
import { SearchBar } from "@/components/tools/SearchBar";
import { ToolCard } from "@/components/tools/ToolCard";
import { Wrench } from "lucide-react";
import { useApp } from "@/contexts/AppContext";

export default function Tools() {
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState<ToolCategory | "all">("all");
  const { language, t } = useApp();

  const filteredTools = useMemo(() => {
    let result = getToolsByCategory(activeCategory);
    if (search.trim()) {
      const query = search.toLowerCase();
      result = result.filter(
        tool =>
          tool.name.toLowerCase().includes(query) ||
          tool.description.toLowerCase().includes(query)
      );
    }
    return result;
  }, [activeCategory, search]);

  const totalCount = tools.length;
  const availableCount = tools.filter(t => t.status === "available").length;

  return (
    <div className="px-4 py-5 animate-page-enter">
      {/* Header */}
      <div className="mb-5">
      {/*  <h1 className="text-xl font-extrabold text-foreground tracking-[-0.02em]">{t("tools.all")}</h1> */}
        <p className="text-[12px] text-muted-foreground mt-1 tracking-[-0.01em]">
          <span className="text-accent font-bold">{availableCount}</span> {t("status.available")}
          <span className="mx-2 text-border">·</span>
          {totalCount - availableCount} {t("status.coming")}
        </p>
      </div>

      {/* Search */}
      <div className="mb-4">
        <SearchBar value={search} onChange={setSearch} />
      </div>

      {/* Category chips */}
      <div className="mb-5">
        <div className="flex gap-1.5 overflow-x-auto pb-2 scrollbar-hide">
          {categories.map((category) => {
            const isActive = activeCategory === category.id;
            const Icon = category.icon;
            return (
              <button
                key={category.id}
                onClick={() => setActiveCategory(category.id)}
                className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-[12px] font-bold whitespace-nowrap transition-all duration-200 active:scale-95 shrink-0 ${
                  isActive
                    ? "bg-primary text-primary-foreground"
                    : "shadow-card text-muted-foreground hover:bg-surface"
                }`}
              >
                {Icon && <Icon className="w-3.5 h-3.5" />}
                <span>{language === "np" ? category.labelNp : category.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Tools Grid */}
      {filteredTools.length > 0 ? (
        <div className="rounded-2xl p-3 shadow-card">
          <div className="grid grid-cols-4 gap-0 stagger-children">
            {filteredTools.map((tool) => (
              <ToolCard key={tool.id} tool={tool} />
            ))}
          </div>
        </div>
      ) : (
        <div className="text-center py-16">
          <div className="w-14 h-14 rounded-2xl bg-muted/50 flex items-center justify-center mx-auto mb-4">
            <Wrench className="w-7 h-7 text-muted-foreground/40" />
          </div>
          <p className="text-foreground font-bold text-sm">No tools found</p>
          <p className="text-xs text-muted-foreground mt-1">Try a different search or category</p>
        </div>
      )}
    </div>
  );
}
