import { Transaction } from "@/lib/dataUtils";
import { cn } from "@/lib/utils";

interface HeatmapChartProps {
  transactions: Transaction[];
}

const diasSemana = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
const horas = Array.from({ length: 24 }, (_, i) => i);

export function HeatmapChart({ transactions }: HeatmapChartProps) {
  // Create a matrix of day x hour
  const matrix: number[][] = Array.from({ length: 7 }, () => Array(24).fill(0));
  
  transactions.forEach((t) => {
    matrix[t.diaSemana][t.horaNum] += t.valor;
  });

  // Find max for color scale
  const maxValue = Math.max(...matrix.flat());
  
  // Only show hours with activity (15-22 typically)
  const activeHours = horas.filter((h) => 
    matrix.some((day) => day[h] > 0)
  );

  const getOpacity = (value: number) => {
    if (value === 0) return 0.05;
    return 0.2 + (value / maxValue) * 0.8;
  };

  return (
    <div className="w-full overflow-x-auto">
      <div className="min-w-[500px]">
        {/* Header */}
        <div className="flex gap-1 mb-1">
          <div className="w-10 shrink-0" />
          {activeHours.map((h) => (
            <div key={h} className="flex-1 text-center text-xs text-muted-foreground">
              {h}h
            </div>
          ))}
        </div>
        
        {/* Rows */}
        {diasSemana.map((dia, dayIndex) => (
          <div key={dia} className="flex gap-1 mb-1">
            <div className="w-10 shrink-0 text-xs text-muted-foreground flex items-center">
              {dia}
            </div>
            {activeHours.map((h) => {
              const value = matrix[dayIndex][h];
              return (
                <div
                  key={h}
                  className={cn(
                    "flex-1 aspect-square rounded-sm min-h-[24px] transition-all cursor-default",
                    value > 0 && "hover:ring-2 hover:ring-primary/50"
                  )}
                  style={{
                    backgroundColor: `hsl(var(--primary) / ${getOpacity(value)})`,
                  }}
                  title={value > 0 ? `${dia} ${h}h: R$ ${value.toFixed(2)}` : ''}
                />
              );
            })}
          </div>
        ))}
        
        {/* Legend */}
        <div className="flex items-center gap-2 mt-4 justify-end">
          <span className="text-xs text-muted-foreground">Menos</span>
          <div className="flex gap-1">
            {[0.1, 0.3, 0.5, 0.7, 0.9].map((opacity) => (
              <div
                key={opacity}
                className="w-4 h-4 rounded-sm"
                style={{ backgroundColor: `hsl(var(--primary) / ${opacity})` }}
              />
            ))}
          </div>
          <span className="text-xs text-muted-foreground">Mais</span>
        </div>
      </div>
    </div>
  );
}
