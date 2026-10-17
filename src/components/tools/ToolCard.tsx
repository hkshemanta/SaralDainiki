import { Link } from "react-router-dom";
import { Tool } from "@/lib/tools-data";
import { useState } from "react";

interface ToolCardProps {
  tool: Tool;
}

export function ToolCard({ tool }: ToolCardProps) {
  const isAvailable = tool.status === "available";
  const [isPressed, setIsPressed] = useState(false);
  
  const content = (
    <div 
      className="flex flex-col items-center text-center py-3 px-1 relative"
      onTouchStart={() => setIsPressed(true)}
      onTouchEnd={() => setIsPressed(false)}
      onMouseDown={() => setIsPressed(true)}
      onMouseUp={() => setIsPressed(false)}
      onMouseLeave={() => setIsPressed(false)}
    >
      {/* New Badge */}
      {tool.isNew && (
        <div className="absolute -top-0.5 right-0 z-10">
          <span className="bg-gradient-to-r from-accent to-accent/80 text-accent-foreground text-[7px] font-extrabold px-1.5 py-[2px] rounded-md uppercase tracking-wider shadow-sm">
            New
          </span>
        </div>
      )}
      
      {/* Icon Container */}
      <div 
        className={`relative w-[52px] h-[52px] rounded-[14px] flex items-center justify-center mb-2 transition-all duration-200 ${
          isAvailable 
            ? " shadow-sm" 
            : "bg-muted/30 border border-border/20"
        }`}
        style={{
          transform: isPressed && isAvailable ? "scale(0.88)" : "scale(1)",
          transition: "transform 0.18s cubic-bezier(0.22, 1, 0.36, 1)",
        }}
      >
        <tool.icon 
        size={25}
          className={`relative w-10 h-10 transition-all duration-200 ${
            isAvailable 
              ? "text-foreground/70" 
              : "text-muted-foreground/20"
          }`}
          strokeWidth={2}
        />
      </div>
      
      {/* Name */}
      <span className={`text-[10.5px] font-semibold leading-tight line-clamp-2 transition-colors tracking-[-0.01em] ${
        isAvailable ? "text-foreground/70" : "text-muted-foreground/30"
      }`}>
        {tool.name}
      </span>
    </div>
  );

  if (isAvailable) {
    return (
      <Link 
        to={`/tool/${tool.id}`} 
        className="block select-none"
      >
        {content}
      </Link>
    );
  }

  return (
    <div className="select-none">
      {content}
    </div>
  );
}
