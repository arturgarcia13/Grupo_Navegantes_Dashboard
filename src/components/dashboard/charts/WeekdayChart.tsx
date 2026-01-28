import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts";
import { DayData } from "@/lib/dataUtils";

interface WeekdayChartProps {
  data: DayData[];
  metric?: 'faturamento' | 'transacoes';
}

export function WeekdayChart({ data, metric = 'faturamento' }: WeekdayChartProps) {
  const maxValue = Math.max(...data.map((d) => d[metric]));
  
  const formatValue = (value: number) => {
    if (metric === 'faturamento') {
      return `R$ ${value.toLocaleString('pt-BR', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`;
    }
    return value.toString();
  };

  return (
    <ResponsiveContainer width="100%" height={300}>
      <BarChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
        <XAxis
          dataKey="dia"
          stroke="hsl(var(--muted-foreground))"
          fontSize={12}
          tickLine={false}
          axisLine={false}
          tickFormatter={(v) => v.slice(0, 3)}
        />
        <YAxis
          tickFormatter={formatValue}
          stroke="hsl(var(--muted-foreground))"
          fontSize={12}
          tickLine={false}
          axisLine={false}
          width={80}
        />
        <Tooltip
          contentStyle={{
            backgroundColor: 'hsl(var(--card))',
            border: '1px solid hsl(var(--border))',
            borderRadius: '8px',
          }}
          formatter={(value: number) => [formatValue(value), metric === 'faturamento' ? 'Faturamento' : 'Transações']}
        />
        <Bar dataKey={metric} radius={[6, 6, 0, 0]}>
          {data.map((entry, index) => (
            <Cell
              key={`cell-${index}`}
              fill={entry[metric] === maxValue ? 'hsl(var(--primary))' : 'hsl(var(--primary) / 0.5)'}
            />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
