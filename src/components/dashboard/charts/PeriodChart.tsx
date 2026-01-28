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

interface PeriodData {
  periodo: string;
  faturamento: number;
  transacoes: number;
  ticketMedio: number;
}

interface PeriodChartProps {
  data: PeriodData[];
}

const COLORS: Record<string, string> = {
  'Manhã': 'hsl(var(--warning))',
  'Tarde': 'hsl(var(--chart-1))',
  'Noite': 'hsl(var(--chart-4))',
};

export function PeriodChart({ data }: PeriodChartProps) {
  const formatCurrency = (value: number) =>
    `R$ ${value.toLocaleString('pt-BR', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`;

  return (
    <ResponsiveContainer width="100%" height={250}>
      <BarChart data={data} layout="vertical" margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" horizontal={false} />
        <XAxis
          type="number"
          tickFormatter={formatCurrency}
          stroke="hsl(var(--muted-foreground))"
          fontSize={12}
          tickLine={false}
          axisLine={false}
        />
        <YAxis
          type="category"
          dataKey="periodo"
          stroke="hsl(var(--muted-foreground))"
          fontSize={12}
          tickLine={false}
          axisLine={false}
          width={60}
        />
        <Tooltip
          contentStyle={{
            backgroundColor: 'hsl(var(--card))',
            border: '1px solid hsl(var(--border))',
            borderRadius: '8px',
          }}
          formatter={(value: number) => [formatCurrency(value), 'Faturamento']}
        />
        <Bar dataKey="faturamento" radius={[0, 6, 6, 0]}>
          {data.map((entry) => (
            <Cell key={entry.periodo} fill={COLORS[entry.periodo] || 'hsl(var(--primary))'} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
