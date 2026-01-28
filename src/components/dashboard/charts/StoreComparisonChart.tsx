import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";

interface StoreData {
  loja: string;
  faturamento: number;
  transacoes: number;
  ticketMedio: number;
  percentual: number;
}

interface StoreComparisonChartProps {
  data: StoreData[];
}

export function StoreComparisonChart({ data }: StoreComparisonChartProps) {
  const formatCurrency = (value: number) =>
    `R$ ${value.toLocaleString('pt-BR', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`;

  return (
    <ResponsiveContainer width="100%" height={300}>
      <BarChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
        <XAxis
          dataKey="loja"
          stroke="hsl(var(--muted-foreground))"
          fontSize={12}
          tickLine={false}
          axisLine={false}
        />
        <YAxis
          yAxisId="left"
          tickFormatter={formatCurrency}
          stroke="hsl(var(--muted-foreground))"
          fontSize={12}
          tickLine={false}
          axisLine={false}
          width={80}
        />
        <YAxis
          yAxisId="right"
          orientation="right"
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
          formatter={(value: number, name: string) => {
            if (name === 'faturamento') return [formatCurrency(value), 'Faturamento'];
            return [value, 'Transações'];
          }}
        />
        <Legend />
        <Bar yAxisId="left" dataKey="faturamento" fill="hsl(var(--chart-1))" radius={[4, 4, 0, 0]} name="Faturamento" />
        <Bar yAxisId="right" dataKey="transacoes" fill="hsl(var(--chart-2))" radius={[4, 4, 0, 0]} name="Transações" />
      </BarChart>
    </ResponsiveContainer>
  );
}
