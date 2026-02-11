import { parse } from 'date-fns';
import { ptBR } from 'date-fns/locale';

export interface Transaction {
  data: Date;
  hora: string;
  horaNum: number;
  valor: number;
  tipoVenda: string;
  mes: string;
  loja: string;
  diaSemana: number;
  diaSemanaStr: string;
  periodo: string;
}

export interface KPIs {
  totalTransacoes: number;
  faturamentoTotal: number;
  ticketMedio: number;
}

export interface HourlyData {
  hora: number;
  faturamento: number;
  transacoes: number;
  ticketMedio: number;
}

export interface DayData {
  dia: string;
  faturamento: number;
  transacoes: number;
  ticketMedio: number;
}

export interface MonthData {
  mes: string;
  faturamento: number;
  transacoes: number;
  ticketMedio: number;
}

export interface PaymentData {
  tipo: string;
  faturamento: number;
  transacoes: number;
  ticketMedio: number;
  percentual: number;
}

export interface PriceRangeData {
  faixa: string;
  count: number;
  percentual: number;
}

const diasSemana = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];
const mesesOrdem = ['agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];

export function parseCSV(csvText: string): Transaction[] {
  const lines = csvText.trim().split('\n');
  const transactions: Transaction[] = [];

  for (let i = 1; i < lines.length; i++) {
    const line = lines[i];
    const parts = line.split(',');
    
    if (parts.length < 6) continue;

    const dataStr = parts[0]?.trim();
    const hora = parts[1]?.trim();
    const valorStr = parts[2]?.trim();
    const tipoVenda = parts[3]?.trim();
    const mes = (parts[4]?.trim()).toLowerCase();
    const loja = (parts[5]?.trim() || 'Não identificada').toLowerCase();

    if (!dataStr || !hora || !valorStr || !tipoVenda) continue;

    try {
      const data = parse(dataStr, 'dd/MM/yyyy', new Date(), { locale: ptBR });
      const valor = parseFloat(valorStr.replace(',', '.'));
      const horaNum = parseInt(hora.split(':')[0]);

      if (isNaN(valor) || isNaN(data.getTime())) continue;

      let periodo = 'Noite';
      if (horaNum >= 6 && horaNum < 12) periodo = 'Manhã';
      else if (horaNum >= 12 && horaNum < 18) periodo = 'Tarde';

      transactions.push({
        data,
        hora,
        horaNum,
        valor,
        tipoVenda,
        mes: mes || getMesFromDate(data),
        loja: loja || 'Não identificada',
        diaSemana: data.getDay(),
        diaSemanaStr: diasSemana[data.getDay()],
        periodo,
      });
    } catch (e) {
      continue;
    }
  }

  return transactions;
}

function getMesFromDate(date: Date): string {
  const month = date.getMonth();
  if (month === 7) return 'agosto';
  if (month === 8) return 'setembro';
  if (month === 9) return 'outubro';
  if (month === 10) return 'novembro';
  if (month === 11) return 'dezembro';
  return 'outro';
}

export function calculateKPIs(transactions: Transaction[]): KPIs {
  const totalTransacoes = transactions.length;
  const faturamentoTotal = transactions.reduce((sum, t) => sum + t.valor, 0);
  const ticketMedio = totalTransacoes > 0 ? faturamentoTotal / totalTransacoes : 0;

  return { totalTransacoes, faturamentoTotal, ticketMedio };
}

export function getHourlyData(transactions: Transaction[]): HourlyData[] {
  const hourlyMap = new Map<number, { faturamento: number; transacoes: number }>();

  for (let h = 0; h < 24; h++) {
    hourlyMap.set(h, { faturamento: 0, transacoes: 0 });
  }

  transactions.forEach((t) => {
    const current = hourlyMap.get(t.horaNum)!;
    current.faturamento += t.valor;
    current.transacoes += 1;
  });

  return Array.from(hourlyMap.entries())
    .map(([hora, data]) => ({
      hora,
      faturamento: data.faturamento,
      transacoes: data.transacoes,
      ticketMedio: data.transacoes > 0 ? data.faturamento / data.transacoes : 0,
    }))
    .filter((h) => h.transacoes > 0);
}

export function getWeekdayData(transactions: Transaction[]): DayData[] {
  const weekdayMap = new Map<number, { faturamento: number; transacoes: number }>();

  for (let d = 0; d < 7; d++) {
    weekdayMap.set(d, { faturamento: 0, transacoes: 0 });
  }

  transactions.forEach((t) => {
    const current = weekdayMap.get(t.diaSemana)!;
    current.faturamento += t.valor;
    current.transacoes += 1;
  });

  return Array.from(weekdayMap.entries()).map(([dia, data]) => ({
    dia: diasSemana[dia],
    faturamento: data.faturamento,
    transacoes: data.transacoes,
    ticketMedio: data.transacoes > 0 ? data.faturamento / data.transacoes : 0,
  }));
}

export function getMonthlyData(transactions: Transaction[]): MonthData[] {
  const monthMap = new Map<string, { faturamento: number; transacoes: number }>();

  mesesOrdem.forEach((m) => {
    monthMap.set(m, { faturamento: 0, transacoes: 0 });
  });

  transactions.forEach((t) => {
    const mes = t.mes.toLowerCase();
    if (monthMap.has(mes)) {
      const current = monthMap.get(mes)!;
      current.faturamento += t.valor;
      current.transacoes += 1;
    }
  });

  return mesesOrdem.map((mes) => {
    const data = monthMap.get(mes)!;
    return {
      mes: mes.charAt(0).toUpperCase() + mes.slice(1),
      faturamento: data.faturamento,
      transacoes: data.transacoes,
      ticketMedio: data.transacoes > 0 ? data.faturamento / data.transacoes : 0,
    };
  });
}

export function getPaymentMethodData(transactions: Transaction[]): PaymentData[] {
  const paymentMap = new Map<string, { faturamento: number; transacoes: number }>();

  transactions.forEach((t) => {
    if (!paymentMap.has(t.tipoVenda)) {
      paymentMap.set(t.tipoVenda, { faturamento: 0, transacoes: 0 });
    }
    const current = paymentMap.get(t.tipoVenda)!;
    current.faturamento += t.valor;
    current.transacoes += 1;
  });

  const totalFaturamento = transactions.reduce((sum, t) => sum + t.valor, 0);

  return Array.from(paymentMap.entries())
    .map(([tipo, data]) => ({
      tipo,
      faturamento: data.faturamento,
      transacoes: data.transacoes,
      ticketMedio: data.transacoes > 0 ? data.faturamento / data.transacoes : 0,
      percentual: totalFaturamento > 0 ? (data.faturamento / totalFaturamento) * 100 : 0,
    }))
    .sort((a, b) => b.faturamento - a.faturamento);
}

export function getPeriodData(transactions: Transaction[]) {
  const periodMap = new Map<string, { faturamento: number; transacoes: number }>();
  const periodos = ['Manhã', 'Tarde', 'Noite'];

  periodos.forEach((p) => {
    periodMap.set(p, { faturamento: 0, transacoes: 0 });
  });

  transactions.forEach((t) => {
    const current = periodMap.get(t.periodo)!;
    current.faturamento += t.valor;
    current.transacoes += 1;
  });

  return periodos.map((periodo) => {
    const data = periodMap.get(periodo)!;
    return {
      periodo,
      faturamento: data.faturamento,
      transacoes: data.transacoes,
      ticketMedio: data.transacoes > 0 ? data.faturamento / data.transacoes : 0,
    };
  });
}

export function getTopPrices(transactions: Transaction[], limit = 10): { valor: number; count: number }[] {
  const priceMap = new Map<number, number>();

  transactions.forEach((t) => {
    const rounded = Math.round(t.valor * 100) / 100;
    priceMap.set(rounded, (priceMap.get(rounded) || 0) + 1);
  });

  return Array.from(priceMap.entries())
    .map(([valor, count]) => ({ valor, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, limit);
}

export function getPriceRangeDistribution(transactions: Transaction[]): PriceRangeData[] {
  const ranges = [
    { min: 0, max: 10, label: 'R$ 0-10' },
    { min: 10, max: 20, label: 'R$ 10-20' },
    { min: 20, max: 30, label: 'R$ 20-30' },
    { min: 30, max: 50, label: 'R$ 30-50' },
    { min: 50, max: 100, label: 'R$ 50-100' },
    { min: 100, max: Infinity, label: 'R$ 100+' },
  ];

  const counts = ranges.map(() => 0);
  const total = transactions.length;

  transactions.forEach((t) => {
    for (let i = 0; i < ranges.length; i++) {
      if (t.valor >= ranges[i].min && t.valor < ranges[i].max) {
        counts[i]++;
        break;
      }
    }
  });

  return ranges.map((range, i) => ({
    faixa: range.label,
    count: counts[i],
    percentual: total > 0 ? (counts[i] / total) * 100 : 0,
  }));
}

// Valid store names that should be shown in comparisons
const validStores = ['pastelaria', 'açaiteria'];

export function getStoreData(transactions: Transaction[]) {
  const storeMap = new Map<string, { faturamento: number; transacoes: number }>();

  transactions.forEach((t) => {
    const lojaRaw = (t.loja || '').toLowerCase().trim();
    // Skip if not a valid store
    if (!validStores.some(v => lojaRaw.includes(v))) return;
    
    // Normalize store name
    const loja = lojaRaw.includes('pastelaria') ? 'Pastelaria' : 'Açaiteria';
    
    if (!storeMap.has(loja)) {
      storeMap.set(loja, { faturamento: 0, transacoes: 0 });
    }
    const current = storeMap.get(loja)!;
    current.faturamento += t.valor;
    current.transacoes += 1;
  });

  const totalFaturamento = Array.from(storeMap.values()).reduce((sum, d) => sum + d.faturamento, 0);

  return Array.from(storeMap.entries())
    .map(([loja, data]) => ({
      loja,
      faturamento: data.faturamento,
      transacoes: data.transacoes,
      ticketMedio: data.transacoes > 0 ? data.faturamento / data.transacoes : 0,
      percentual: totalFaturamento > 0 ? (data.faturamento / totalFaturamento) * 100 : 0,
    }))
    .sort((a, b) => b.faturamento - a.faturamento);
}

export function getBestHour(transactions: Transaction[], metric: 'transacoes' | 'faturamento'): number {
  const hourlyData = getHourlyData(transactions);
  if (hourlyData.length === 0) return 0;
  
  const best = hourlyData.reduce((prev, current) =>
    current[metric] > prev[metric] ? current : prev
  );
  return best.hora;
}

export function getBestDay(transactions: Transaction[], metric: 'transacoes' | 'faturamento'): string {
  const weekdayData = getWeekdayData(transactions);
  const filtered = weekdayData.filter(d => d[metric] > 0);
  if (filtered.length === 0) return 'N/A';
  
  const best = filtered.reduce((prev, current) =>
    current[metric] > prev[metric] ? current : prev
  );
  return best.dia;
}

export function generateInsights(transactions: Transaction[]): string[] {
  const insights: string[] = [];
  
  if (transactions.length === 0) {
    insights.push('📊 Nenhuma transação encontrada para os filtros selecionados');
    return insights;
  }
  
  const kpis = calculateKPIs(transactions);
  const hourlyData = getHourlyData(transactions);
  const weekdayData = getWeekdayData(transactions);
  const paymentData = getPaymentMethodData(transactions);
  const periodData = getPeriodData(transactions);

  // Best hour for revenue
  if (hourlyData.length > 0) {
    const bestHourRevenue = hourlyData.reduce((p, c) => c.faturamento > p.faturamento ? c : p);
    insights.push(`🕐 Horário de ouro: ${bestHourRevenue.hora}h com R$ ${bestHourRevenue.faturamento.toFixed(2)} em vendas`);
  }

  // Best day for revenue
  const filteredWeekday = weekdayData.filter(d => d.faturamento > 0);
  if (filteredWeekday.length > 0) {
    const bestDay = filteredWeekday.reduce((p, c) => c.faturamento > p.faturamento ? c : p);
    insights.push(`📅 Melhor dia: ${bestDay.dia} com R$ ${bestDay.faturamento.toFixed(2)} de faturamento`);
  }

  // Dominant payment method
  if (paymentData.length > 0) {
    insights.push(`💳 ${paymentData[0].tipo} representa ${paymentData[0].percentual.toFixed(1)}% do faturamento`);
  }

  // Best period
  const filteredPeriod = periodData.filter(p => p.faturamento > 0);
  if (filteredPeriod.length > 0) {
    const bestPeriod = filteredPeriod.reduce((p, c) => c.faturamento > p.faturamento ? c : p);
    insights.push(`☀️ Período mais forte: ${bestPeriod.periodo} (R$ ${bestPeriod.faturamento.toFixed(2)})`);
  }

  // Ticket médio analysis
  if (kpis.ticketMedio > 20) {
    insights.push(`✨ Ticket médio saudável de R$ ${kpis.ticketMedio.toFixed(2)} indica bom valor por transação`);
  }

  return insights;
}

export function getUniqueValues(transactions: Transaction[], field: 'tipoVenda' | 'mes' | 'loja'): string[] {
  const values = new Set<string>();
  transactions.forEach((t) => {
    const val = t[field];
    if (val && val.trim() !== '') {
      values.add(field === 'mes' ? val.toLowerCase() : val);
    }
  });
  
  if (field === 'mes') {
    return mesesOrdem.filter(m => values.has(m)).map(m => m.charAt(0).toUpperCase() + m.slice(1));
  }
  
  return Array.from(values).sort();
}

export function filterTransactions(
  transactions: Transaction[],
  filters: { mes?: string; tipoVenda?: string; loja?: string }
): Transaction[] {
  return transactions.filter((t) => {
    if (filters.mes && filters.mes !== 'Todos' && t.mes.toLowerCase() !== filters.mes.toLowerCase()) {
      return false;
    }
    if (filters.tipoVenda && filters.tipoVenda !== 'Todos' && t.tipoVenda !== filters.tipoVenda) {
      return false;
    }
    if (filters.loja && filters.loja !== 'Todas') {
      const lojaFilter = filters.loja.toLowerCase();
      const lojaData = t.loja.toLowerCase();
      if (lojaFilter === 'não identificada' && lojaData !== '' && lojaData !== 'não identificada') {
        return false;
      }
      if (lojaFilter !== 'não identificada' && lojaData !== lojaFilter) {
        return false;
      }
    }
    return true;
  });
}
