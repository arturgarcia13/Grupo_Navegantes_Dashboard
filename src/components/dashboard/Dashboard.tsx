import { useState, useEffect, useMemo } from "react";
import { 
  DollarSign, 
  ShoppingCart, 
  TrendingUp,
  Clock,
  Calendar,
  BarChart3,
} from "lucide-react";
import { KPICard } from "./KPICard";
import { ChartCard } from "./ChartCard";
import { FilterBar } from "./FilterBar";
import { InsightsPanel } from "./InsightsPanel";
import { ThemeToggle } from "./ThemeToggle";
import { RevenueChart } from "./charts/RevenueChart";
import { WeekdayChart } from "./charts/WeekdayChart";
import { PaymentDonut } from "./charts/PaymentDonut";
import { MonthlyChart } from "./charts/MonthlyChart";
import { PeriodChart } from "./charts/PeriodChart";
import { PriceDistributionChart } from "./charts/PriceDistributionChart";
import { HeatmapChart } from "./charts/HeatmapChart";
import { TopPricesTable } from "./charts/TopPricesTable";
import { StoreComparisonChart } from "./charts/StoreComparisonChart";
import {
  Transaction,
  parseCSV,
  calculateKPIs,
  getHourlyData,
  getWeekdayData,
  getMonthlyData,
  getPaymentMethodData,
  getPeriodData,
  getTopPrices,
  getPriceRangeDistribution,
  getStoreData,
  getBestHour,
  getBestDay,
  generateInsights,
  getUniqueValues,
  filterTransactions,
} from "@/lib/dataUtils";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export function Dashboard() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  // Filters
  const [selectedMes, setSelectedMes] = useState("Todos");
  const [selectedTipo, setSelectedTipo] = useState("Todos");
  const [selectedLoja, setSelectedLoja] = useState("Todas");

  useEffect(() => {
    fetch('/data/transacoes.csv')
      .then((res) => res.text())
      .then((text) => {
        const parsed = parseCSV(text);
        setTransactions(parsed);
        setLoading(false);
      })
      .catch((err) => {
        console.error('Error loading data:', err);
        setError('Erro ao carregar os dados');
        setLoading(false);
      });
  }, []);

  // Filter options
  const meses = useMemo(() => getUniqueValues(transactions, 'mes'), [transactions]);
  const tiposVenda = useMemo(() => getUniqueValues(transactions, 'tipoVenda'), [transactions]);
  const lojas = useMemo(() => {
    const allLojas = getStoreData(transactions);
    return allLojas.map(l => l.loja);
  }, [transactions]);

  // Filtered data
  const filteredTransactions = useMemo(() => {
    return filterTransactions(transactions, {
      mes: selectedMes,
      tipoVenda: selectedTipo,
      loja: selectedLoja,
    });
  }, [transactions, selectedMes, selectedTipo, selectedLoja]);

  // Computed metrics
  const kpis = useMemo(() => calculateKPIs(filteredTransactions), [filteredTransactions]);
  const hourlyData = useMemo(() => getHourlyData(filteredTransactions), [filteredTransactions]);
  const weekdayData = useMemo(() => getWeekdayData(filteredTransactions), [filteredTransactions]);
  const monthlyData = useMemo(() => getMonthlyData(filteredTransactions), [filteredTransactions]);
  const paymentData = useMemo(() => getPaymentMethodData(filteredTransactions), [filteredTransactions]);
  const periodData = useMemo(() => getPeriodData(filteredTransactions), [filteredTransactions]);
  const topPrices = useMemo(() => getTopPrices(filteredTransactions), [filteredTransactions]);
  const priceDistribution = useMemo(() => getPriceRangeDistribution(filteredTransactions), [filteredTransactions]);
  const storeData = useMemo(() => getStoreData(filteredTransactions), [filteredTransactions]);
  const insights = useMemo(() => generateInsights(filteredTransactions), [filteredTransactions]);
  const bestHourTransactions = useMemo(() => getBestHour(filteredTransactions, 'transacoes'), [filteredTransactions]);
  const bestHourRevenue = useMemo(() => getBestHour(filteredTransactions, 'faturamento'), [filteredTransactions]);
  const bestDayRevenue = useMemo(() => getBestDay(filteredTransactions, 'faturamento'), [filteredTransactions]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-4">
          <div className="h-12 w-12 animate-spin rounded-full border-4 border-primary border-t-transparent" />
          <p className="text-muted-foreground">Carregando dados...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="text-center">
          <p className="text-destructive text-lg">{error}</p>
        </div>
      </div>
    );
  }

  const formatCurrency = (value: number) =>
    `R$ ${value.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 border-b border-border bg-card/80 backdrop-blur-md">
        <div className="container mx-auto px-4 py-4">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div>
              <h1 className="text-2xl font-bold text-foreground">
                Dashboard de Vendas
              </h1>
              <p className="text-sm text-muted-foreground">
                Análise de Agosto, Setembro e Outubro 2025
              </p>
            </div>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <BarChart3 className="h-4 w-4" />
                <span>{filteredTransactions.length.toLocaleString('pt-BR')} transações</span>
              </div>
              <ThemeToggle />
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-6 space-y-6">
        {/* Filters */}
        <FilterBar
          meses={meses}
          tiposVenda={tiposVenda}
          lojas={lojas}
          selectedMes={selectedMes}
          selectedTipo={selectedTipo}
          selectedLoja={selectedLoja}
          onMesChange={setSelectedMes}
          onTipoChange={setSelectedTipo}
          onLojaChange={setSelectedLoja}
        />

        {/* KPIs */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <KPICard
            title="Faturamento Total"
            value={formatCurrency(kpis.faturamentoTotal)}
            icon={DollarSign}
            variant="primary"
            delay={0}
          />
          <KPICard
            title="Total de Transações"
            value={kpis.totalTransacoes.toLocaleString('pt-BR')}
            icon={ShoppingCart}
            variant="success"
            delay={100}
          />
          <KPICard
            title="Ticket Médio"
            value={formatCurrency(kpis.ticketMedio)}
            icon={TrendingUp}
            delay={200}
          />
          <KPICard
            title="Horário de Pico"
            value={`${bestHourRevenue}h`}
            subtitle={`Mais vendas: ${bestHourTransactions}h | Dia forte: ${bestDayRevenue}`}
            icon={Clock}
            delay={300}
          />
        </div>

        {/* Insights */}
        <InsightsPanel insights={insights} />

        {/* Tabs for different views */}
        <Tabs defaultValue="geral" className="space-y-6">
          <TabsList className="bg-card border border-border">
            <TabsTrigger value="geral">Visão Geral</TabsTrigger>
            <TabsTrigger value="temporal">Análise Temporal</TabsTrigger>
            <TabsTrigger value="pagamentos">Pagamentos</TabsTrigger>
            <TabsTrigger value="lojas">Lojas</TabsTrigger>
          </TabsList>

          <TabsContent value="geral" className="space-y-6">
            {/* Main Charts */}
            <div className="grid gap-6 lg:grid-cols-2">
              <ChartCard
                title="Faturamento por Hora"
                subtitle="Distribuição de receita ao longo do dia"
                delay={400}
              >
                <RevenueChart data={hourlyData} />
              </ChartCard>

              <ChartCard
                title="Faturamento por Dia da Semana"
                subtitle="Performance semanal"
                delay={500}
              >
                <WeekdayChart data={weekdayData} />
              </ChartCard>
            </div>

            <div className="grid gap-6 lg:grid-cols-3">
              <ChartCard
                title="Faturamento por Mês"
                subtitle="Evolução mensal"
                delay={600}
              >
                <MonthlyChart data={monthlyData} />
              </ChartCard>

              <ChartCard
                title="Participação por Pagamento"
                subtitle="Distribuição do faturamento"
                delay={700}
              >
                <PaymentDonut data={paymentData} />
              </ChartCard>

              <ChartCard
                title="Faturamento por Período"
                subtitle="Manhã, Tarde e Noite"
                delay={800}
              >
                <PeriodChart data={periodData} />
              </ChartCard>
            </div>
          </TabsContent>

          <TabsContent value="temporal" className="space-y-6">
            <ChartCard
              title="Mapa de Calor - Vendas"
              subtitle="Intensidade de faturamento por dia e hora"
              delay={400}
            >
              <HeatmapChart transactions={filteredTransactions} />
            </ChartCard>

            <div className="grid gap-6 lg:grid-cols-2">
              <ChartCard
                title="Transações por Dia da Semana"
                subtitle="Volume de vendas por dia"
                delay={500}
              >
                <WeekdayChart data={weekdayData} metric="transacoes" />
              </ChartCard>

              <ChartCard
                title="Distribuição por Faixa de Preço"
                subtitle="Segmentação de valores"
                delay={600}
              >
                <PriceDistributionChart data={priceDistribution} />
              </ChartCard>
            </div>

            <ChartCard
              title="Top 10 Valores Mais Frequentes"
              subtitle="Preços que mais aparecem nas vendas"
              delay={700}
            >
              <TopPricesTable data={topPrices} />
            </ChartCard>
          </TabsContent>

          <TabsContent value="pagamentos" className="space-y-6">
            <div className="grid gap-6 lg:grid-cols-2">
              <ChartCard
                title="Participação por Método"
                subtitle="Distribuição do faturamento por tipo de pagamento"
                delay={400}
              >
                <PaymentDonut data={paymentData} />
              </ChartCard>

              <ChartCard
                title="Métricas por Pagamento"
                subtitle="Detalhamento por tipo"
                delay={500}
                className="lg:col-span-1"
              >
                <div className="space-y-4">
                  {paymentData.map((p, i) => (
                    <div key={p.tipo} className="flex items-center justify-between p-3 rounded-lg bg-muted/50 animate-fade-in" style={{ animationDelay: `${600 + i * 100}ms` }}>
                      <div>
                        <p className="font-medium text-foreground">{p.tipo}</p>
                        <p className="text-sm text-muted-foreground">{p.transacoes} transações</p>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold text-foreground">{formatCurrency(p.faturamento)}</p>
                        <p className="text-sm text-muted-foreground">
                          Ticket: {formatCurrency(p.ticketMedio)}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </ChartCard>
            </div>
          </TabsContent>

          <TabsContent value="lojas" className="space-y-6">
            {storeData.length > 1 ? (
              <>
                <ChartCard
                  title="Comparativo de Lojas"
                  subtitle="Faturamento e transações por unidade"
                  delay={400}
                >
                  <StoreComparisonChart data={storeData} />
                </ChartCard>

                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {storeData.map((store, i) => (
                    <div
                      key={store.loja}
                      className="rounded-xl border border-border bg-card p-6 shadow-card animate-fade-in"
                      style={{ animationDelay: `${500 + i * 100}ms` }}
                    >
                      <div className="flex items-center justify-between mb-4">
                        <h4 className="font-semibold text-foreground">{store.loja}</h4>
                        <span className="text-sm text-primary font-medium">
                          {store.percentual.toFixed(1)}%
                        </span>
                      </div>
                      <div className="space-y-2">
                        <div className="flex justify-between text-sm">
                          <span className="text-muted-foreground">Faturamento</span>
                          <span className="font-medium">{formatCurrency(store.faturamento)}</span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span className="text-muted-foreground">Transações</span>
                          <span className="font-medium">{store.transacoes}</span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span className="text-muted-foreground">Ticket Médio</span>
                          <span className="font-medium">{formatCurrency(store.ticketMedio)}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <div className="text-center py-12 text-muted-foreground">
                <Calendar className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>Dados de múltiplas lojas não disponíveis para os filtros selecionados.</p>
                <p className="text-sm mt-2">Tente remover filtros para ver o comparativo entre lojas.</p>
              </div>
            )}
          </TabsContent>
        </Tabs>
      </main>

      {/* Footer */}
      <footer className="border-t border-border bg-card mt-12">
        <div className="container mx-auto px-4 py-6">
          <p className="text-center text-sm text-muted-foreground">
            Dashboard de Vendas • Dados de Agosto a Outubro 2025 • {transactions.length.toLocaleString('pt-BR')} transações analisadas
          </p>
        </div>
      </footer>
    </div>
  );
}
