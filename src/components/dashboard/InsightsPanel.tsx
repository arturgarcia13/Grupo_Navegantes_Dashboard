import { Lightbulb } from "lucide-react";

interface InsightsPanelProps {
  insights: string[];
}

export function InsightsPanel({ insights }: InsightsPanelProps) {
  return (
    <div className="rounded-xl border border-primary/20 bg-gradient-to-br from-primary/5 to-transparent p-6 shadow-card animate-fade-in">
      <div className="mb-4 flex items-center gap-2">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/20">
          <Lightbulb className="h-4 w-4 text-primary" />
        </div>
        <h3 className="text-lg font-semibold text-foreground">Insights Automáticos</h3>
      </div>
      <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
        {insights.map((insight, index) => (
          <div
            key={index}
            className="rounded-lg bg-card/50 p-3 text-sm text-foreground border border-border/50 animate-slide-in"
            style={{ animationDelay: `${index * 100}ms` }}
          >
            {insight}
          </div>
        ))}
      </div>
    </div>
  );
}
