import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useEffect, useState, useMemo } from "react";
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import { Zap, TrendingUp, Factory, Calendar, AlertCircle, AlertTriangle } from "lucide-react";

interface DashboardData {
  resumo: {
    total_geracao: number;
    media_diaria: number;
    usinas_ativas: number;
    periodo: string;
  };
  geracao_por_cliente: Array<{
    CLIENTE: string;
    "GERAÇÃO TOTAL": number;
    "NÚMERO DE USINAS": number;
  }>;
  geracao_por_estado: Array<{
    ESTADO: string;
    "GERAÇÃO TOTAL": number;
    "NÚMERO DE USINAS": number;
  }>;
  geracao_por_tipo: Array<{
    TIPO: string;
    "GERAÇÃO TOTAL": number;
    "NÚMERO DE USINAS": number;
  }>;
  top_usinas: Array<{
    USINA: string;
    GERAÇÃO: number;
    "CAPACIDADE INSTALADA (kW/p)": number;
    CLIENTE: string;
    ESTADO: string;
    "% vs Estimada": number;
  }>;
  geracao_diaria: Array<{
    DATA: string;
    "GERAÇÃO TOTAL": number;
  }>;
  problemas: Array<any>;
}

interface ComparativoData {
  DATA: string;
  GERAÇÃO_REAL: number;
  GERAÇÃO_PREVISTA: number;
}

interface UsinaGeracaoData {
  DATA: string;
  USINA: string;
  CLIENTE: string;
  GERAÇÃO_REAL: number;
  GERAÇÃO_PREVISTA: number;
}

interface Alerta {
  USINA: string;
  CLIENTE: string;
  ESTADO: string;
  [key: string]: any;
}

interface ResumoAlertas {
  total_alertas: number;
  criticos: number;
  altos: number;
  medios: number;
  desvio_total_mwh: number;
  usinas_afetadas: number;
}

function AlertasTab() {
  const [alertas, setAlertas] = useState<Alerta[]>([]);
  const [resumoAlertas, setResumoAlertas] = useState<ResumoAlertas | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/alertas_usinas.json")
      .then((res) => res.json())
      .then((jsonData) => {
        setAlertas(jsonData.alertas || []);
        setResumoAlertas(jsonData.resumo || null);
        setLoading(false);
      })
      .catch((error) => {
        console.error("Erro ao carregar alertas:", error);
        setLoading(false);
      });
  }, []);

  const getSeveridadeColor = (severidade: string) => {
    switch (severidade) {
      case "CRÍTICO":
        return "border-red-600/30 bg-red-600/5";
      case "ALTO":
        return "border-orange-500/30 bg-orange-500/5";
      case "MÉDIO":
        return "border-yellow-500/30 bg-yellow-500/5";
      default:
        return "border-primary/30 bg-primary/5";
    }
  };

  const getSeveridadeIcon = (severidade: string) => {
    switch (severidade) {
      case "CRÍTICO":
        return <AlertTriangle className="w-5 h-5 text-red-500" />;
      case "ALTO":
        return <AlertCircle className="w-5 h-5 text-orange-400" />;
      case "MÉDIO":
        return <AlertCircle className="w-5 h-5 text-yellow-400" />;
      default:
        return <AlertCircle className="w-5 h-5 text-primary" />;
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-8">
        <p className="text-muted-foreground">Carregando alertas...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        <Card className="glass-card border-primary/20">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Total de Alertas
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-primary">
              {resumoAlertas?.total_alertas}
            </div>
          </CardContent>
        </Card>

        <Card className="glass-card border-red-600/20">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Criticos
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-red-500">
              {resumoAlertas?.criticos}
            </div>
          </CardContent>
        </Card>

        <Card className="glass-card border-orange-500/20">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Altos
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-orange-400">
              {resumoAlertas?.altos}
            </div>
          </CardContent>
        </Card>

        <Card className="glass-card border-yellow-500/20">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Medios
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-yellow-400">
              {resumoAlertas?.medios}
            </div>
          </CardContent>
        </Card>

        <Card className="glass-card border-accent/20">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Desvio Total
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-accent">
              {(resumoAlertas?.desvio_total_mwh || 0).toFixed(0)}
            </div>
            <p className="text-xs text-muted-foreground mt-1">MWh</p>
          </CardContent>
        </Card>
      </div>

      <Card className="glass-card border-primary/20">
        <CardHeader>
          <CardTitle className="text-2xl">Usinas em Alerta</CardTitle>
          <p className="text-muted-foreground">Desempenho abaixo de 75% da estimativa</p>
        </CardHeader>
        <CardContent>
          <div className="space-y-3 max-h-96 overflow-y-auto">
            {alertas.length === 0 ? (
              <p className="text-center text-muted-foreground py-8">Nenhuma usina em alerta</p>
            ) : (
              alertas.map((alerta, index) => (
                <div
                  key={index}
                  className={`p-4 rounded-lg border ${getSeveridadeColor(
                    alerta.SEVERIDADE
                  )}`}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-start gap-3 flex-1">
                      <div className="mt-1">
                        {getSeveridadeIcon(alerta.SEVERIDADE)}
                      </div>
                      <div className="flex-1">
                        <p className="font-bold text-foreground">{alerta.USINA}</p>
                        <p className="text-sm text-muted-foreground">
                          {alerta.CLIENTE} - {alerta.ESTADO}
                        </p>
                        <p className="text-xs text-muted-foreground mt-1">
                          {alerta["OBSERVACAO"]}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-lg">
                        {(alerta.PERCENTUAL_REALIZADO || 0).toFixed(1)}%
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {(alerta["GERACAO_REAL"] || 0).toFixed(0)} / {(alerta["GERACAO_PREVISTA"] || 0).toFixed(0)} MWh
                      </p>
                      <p className="text-xs text-muted-foreground mt-1">
                        Desvio: {(alerta.DESVIO || 0).toFixed(0)} MWh
                      </p>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export default function Home() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [comparativo, setComparativo] = useState<ComparativoData[]>([]);
  const [usinaGeracaoData, setUsinaGeracaoData] = useState<UsinaGeracaoData[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterType, setFilterType] = useState<"total" | "usina" | "cliente">("total");
  const [selectedUsina, setSelectedUsina] = useState<string>("");
  const [selectedCliente, setSelectedCliente] = useState<string>("");
  const [startDate, setStartDate] = useState<string>("01/02/2026");
  const [endDate, setEndDate] = useState<string>("11/02/2026");

  useEffect(() => {
    Promise.all([
      fetch("/dados_dashboard.json").then((res) => res.json()),
      fetch("/geracao_diaria_comparativo.json").then((res) => res.json()),
      fetch("/geracao_usina_diaria.json").then((res) => res.json()),
    ])
      .then(([jsonData, comparativoData, usinaData]) => {
        setData(jsonData);
        setComparativo(comparativoData);
        setUsinaGeracaoData(usinaData);
        if (usinaData.length > 0) {
          setSelectedUsina(usinaData[0].USINA);
        }
        setLoading(false);
      })
      .catch((error) => {
        console.error("Erro ao carregar dados:", error);
        setLoading(false);
      });
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <Zap className="w-16 h-16 mx-auto mb-4 text-primary animate-pulse" />
          <p className="text-xl text-muted-foreground">Carregando dados...</p>
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-xl text-destructive">Erro ao carregar dados do dashboard</p>
      </div>
    );
  }

  const COLORS = [
    "oklch(0.68 0.18 40)",
    "oklch(0.45 0.20 250)",
    "oklch(0.65 0.20 160)",
    "oklch(0.75 0.15 60)",
    "oklch(0.55 0.18 280)",
  ];

  // Obter lista única de usinas e clientes
  const usinas = Array.from(new Set(usinaGeracaoData.map((item) => item.USINA))).sort();
  const clientes = Array.from(new Set(usinaGeracaoData.map((item) => item.CLIENTE))).sort();

  // Funcao para converter data de string para Date (aceita DD/MM/YYYY ou YYYY-MM-DD)
  const parseDate = (dateStr: string): Date => {
    let day, month, year;
    if (dateStr.includes("/")) {
      [day, month, year] = dateStr.split("/").map(Number);
    } else if (dateStr.includes("-")) {
      [year, month, day] = dateStr.split("-").map(Number);
    } else {
      return new Date(NaN);
    }
    const date = new Date(year, month - 1, day);
    date.setHours(0, 0, 0, 0);
    return date;
  };

  // Funcao para extrair apenas a data de um timestamp
  const getDateOnly = (dateStr: string): Date => {
    const date = new Date(dateStr);
    date.setHours(0, 0, 0, 0);
    return date;
  };

  // Funcao para filtrar dados por periodo
  const filterByDateRange = (items: any[]): any[] => {
    const start = parseDate(startDate);
    const end = parseDate(endDate);
    return items.filter((item) => {
      const itemDate = getDateOnly(item.DATA);
      return itemDate >= start && itemDate <= end;
    });
  };

  // Preparar dados para gráficos com acumulados usando useMemo
  const geracaoDiariaChart = useMemo(() => {
    let chart: any[] = [];

    if (filterType === "total") {
      const filtered = filterByDateRange(comparativo);
      chart = filtered.length > 0
        ? filtered.map((item, index) => {
            const realAcum = filtered
              .slice(0, index + 1)
              .reduce((sum, d) => sum + d.GERAÇÃO_REAL, 0);
            const previstaAcum = filtered
              .slice(0, index + 1)
              .reduce((sum, d) => sum + d.GERAÇÃO_PREVISTA, 0);
            const dataObj = new Date(item.DATA);
            return {
              data: dataObj.toLocaleDateString("pt-BR", {
                day: "2-digit",
                month: "2-digit",
              }),
              real: parseFloat((item.GERAÇÃO_REAL / 1000).toFixed(1)),
              prevista: parseFloat((item.GERAÇÃO_PREVISTA / 1000).toFixed(1)),
              realAcum: parseFloat((realAcum / 1000).toFixed(1)),
              previstaAcum: parseFloat((previstaAcum / 1000).toFixed(1)),
            };
          })
        : data.geracao_diaria.map((item) => ({
            data: new Date(item.DATA).toLocaleDateString("pt-BR", {
              day: "2-digit",
              month: "2-digit",
            }),
            real: parseFloat((item["GERAÇÃO TOTAL"] / 1000).toFixed(1)),
            prevista: 0,
            realAcum: 0,
            previstaAcum: 0,
          }));
    } else if (filterType === "usina" && selectedUsina) {
      const filtered = filterByDateRange(usinaGeracaoData.filter((item) => item.USINA === selectedUsina));
      chart = filtered.map((item, index) => {
        const realAcum = filtered
          .slice(0, index + 1)
          .reduce((sum, d) => sum + d.GERAÇÃO_REAL, 0);
        const previstaAcum = filtered
          .slice(0, index + 1)
          .reduce((sum, d) => sum + d.GERAÇÃO_PREVISTA, 0);
        const dateObj = new Date(item.DATA);
        return {
          data: dateObj.toLocaleDateString("pt-BR", {
            day: "2-digit",
            month: "2-digit",
          }),
          real: parseFloat((item.GERAÇÃO_REAL / 1000).toFixed(1)),
          prevista: parseFloat((item.GERAÇÃO_PREVISTA / 1000).toFixed(1)),
          realAcum: parseFloat((realAcum / 1000).toFixed(1)),
          previstaAcum: parseFloat((previstaAcum / 1000).toFixed(1)),
        };
      });
    } else if (filterType === "cliente" && selectedCliente) {
      const clienteData = filterByDateRange(usinaGeracaoData.filter((item) => item.CLIENTE === selectedCliente));
      // Agrupar por data e somar
      const groupedByDate: { [key: string]: { real: number; prevista: number } } = {};
      clienteData.forEach((item) => {
        if (!groupedByDate[item.DATA]) {
          groupedByDate[item.DATA] = { real: 0, prevista: 0 };
        }
        groupedByDate[item.DATA].real += item.GERAÇÃO_REAL;
        groupedByDate[item.DATA].prevista += item.GERAÇÃO_PREVISTA;
      });

      const sortedEntries = Object.entries(groupedByDate).sort(([dateA], [dateB]) => dateA.localeCompare(dateB));
      chart = sortedEntries.map(([date, values], index) => {
        const realAcum = sortedEntries
          .slice(0, index + 1)
          .reduce((sum, [_, v]) => sum + v.real, 0);
        const previstaAcum = sortedEntries
          .slice(0, index + 1)
          .reduce((sum, [_, v]) => sum + v.prevista, 0);
        const dateObj = new Date(date);
        return {
          data: dateObj.toLocaleDateString("pt-BR", {
            day: "2-digit",
            month: "2-digit",
          }),
          real: parseFloat((values.real / 1000).toFixed(1)),
          prevista: parseFloat((values.prevista / 1000).toFixed(1)),
          realAcum: parseFloat((realAcum / 1000).toFixed(1)),
          previstaAcum: parseFloat((previstaAcum / 1000).toFixed(1)),
        };
      });
    }

    return chart;
  }, [filterType, selectedUsina, selectedCliente, startDate, endDate, comparativo, usinaGeracaoData, data?.geracao_diaria]);

  // Calcular altura do gráfico dinamicamente
  const chartHeight = Math.max(600, Math.min(1000, geracaoDiariaChart.length * 60 + 300));

  // Calcular resumo filtrado por período
  const getFilteredSummary = () => {
    let filteredData: any[] = [];
    
    if (filterType === "total") {
      filteredData = filterByDateRange(comparativo);
    } else if (filterType === "usina" && selectedUsina) {
      filteredData = filterByDateRange(usinaGeracaoData.filter((item) => item.USINA === selectedUsina));
    } else if (filterType === "cliente" && selectedCliente) {
      filteredData = filterByDateRange(usinaGeracaoData.filter((item) => item.CLIENTE === selectedCliente));
    }
    
    if (filteredData.length === 0) {
      return {
        total_geracao: 0,
        media_diaria: 0,
        usinas_ativas: 0,
        periodo: `${startDate} a ${endDate}`,
      };
    }
    
    const totalReal = filteredData.reduce((sum, item) => sum + (item.GERAÇÃO_REAL || 0), 0);
    const mediaDiaria = totalReal / filteredData.length;
    
    // Contar usinas únicas no período filtrado
    let usinasUnicas = new Set<string>();
    if (filterType === "total") {
      usinaGeracaoData.forEach((item) => {
        const itemDate = getDateOnly(item.DATA);
        const start = parseDate(startDate);
        const end = parseDate(endDate);
        if (itemDate >= start && itemDate <= end) {
          usinasUnicas.add(item.USINA);
        }
      });
    } else if (filterType === "usina" && selectedUsina) {
      usinasUnicas.add(selectedUsina);
    } else if (filterType === "cliente" && selectedCliente) {
      usinaGeracaoData.forEach((item) => {
        if (item.CLIENTE === selectedCliente) {
          const itemDate = getDateOnly(item.DATA);
          const start = parseDate(startDate);
          const end = parseDate(endDate);
          if (itemDate >= start && itemDate <= end) {
            usinasUnicas.add(item.USINA);
          }
        }
      });
    }
    
    return {
      total_geracao: totalReal,
      media_diaria: mediaDiaria,
      usinas_ativas: usinasUnicas.size,
      periodo: `${startDate} a ${endDate}`,
    };
  };
  
  const filteredSummary = getFilteredSummary();

  const clientesChart = data.geracao_por_cliente.map((item) => ({
    cliente: item.CLIENTE,
    geracao: (item["GERAÇÃO TOTAL"] / 1000).toFixed(1),
    usinas: item["NÚMERO DE USINAS"],
  }));

  const estadosChart = data.geracao_por_estado.slice(0, 10).map((item) => ({
    estado: item.ESTADO,
    geracao: (item["GERAÇÃO TOTAL"] / 1000).toFixed(1),
    usinas: item["NÚMERO DE USINAS"],
  }));

  const tiposChart = data.geracao_por_tipo.map((item) => ({
    tipo: item.TIPO,
    geracao: item["GERAÇÃO TOTAL"],
    usinas: item["NÚMERO DE USINAS"],
  }));

  const topUsinasChart = data.top_usinas.slice(0, 15).map((item) => ({
    usina: item.USINA,
    geracao: (item.GERAÇÃO / 1000).toFixed(1),
    cliente: item.CLIENTE,
  }));

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border/50 backdrop-blur-sm bg-card/30 sticky top-0 z-50">
        <div className="container py-6">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-lg bg-primary/20 flex items-center justify-center">
              <Zap className="w-7 h-7 text-primary" />
            </div>
            <div>
              <h1 className="text-3xl font-bold tracking-tight">
                Dashboard de Usinas Fotovoltaicas
              </h1>
              <p className="text-muted-foreground">
                Monitoramento de Geração - Fevereiro 2026
              </p>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container py-8">
        {/* Métricas Principais */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8 animate-slide-in-diagonal">
          <Card className="glass-card glow-on-hover border-primary/20">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Geração Total
              </CardTitle>
              <Zap className="w-5 h-5 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="metric-number">
                {(filteredSummary.total_geracao / 1000).toFixed(1)}
              </div>
              <p className="text-xs text-muted-foreground mt-2">MWh gerados no período</p>
            </CardContent>
          </Card>

          <Card className="glass-card glow-on-hover border-accent/20">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Média Diária
              </CardTitle>
              <TrendingUp className="w-5 h-5 text-accent" />
            </CardHeader>
            <CardContent>
              <div className="metric-number">
                {(filteredSummary.media_diaria / 1000).toFixed(1)}
              </div>
              <p className="text-xs text-muted-foreground mt-2">MWh/dia em média</p>
            </CardContent>
          </Card>

          <Card className="glass-card glow-on-hover border-chart-4/20">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Usinas Ativas
              </CardTitle>
              <Factory className="w-5 h-5 text-chart-4" />
            </CardHeader>
            <CardContent>
              <div className="metric-number">{filteredSummary.usinas_ativas}</div>
              <p className="text-xs text-muted-foreground mt-2">usinas em operação</p>
            </CardContent>
          </Card>

          <Card className="glass-card glow-on-hover border-chart-2/20">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Período
              </CardTitle>
              <Calendar className="w-5 h-5 text-chart-2" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-foreground">
                {startDate} a {endDate}
              </div>
              <p className="text-xs text-muted-foreground mt-2">{geracaoDiariaChart.length} dias analisados</p>
            </CardContent>
          </Card>
        </div>

        {/* Tabs de Visualizações */}
        <Tabs defaultValue="diaria" className="space-y-6">
          <TabsList className="glass-card border-border/50">
            <TabsTrigger value="diaria">Geração Diária</TabsTrigger>
            <TabsTrigger value="clientes">Clientes</TabsTrigger>
            <TabsTrigger value="estados">Estados</TabsTrigger>
            <TabsTrigger value="usinas">Top Usinas</TabsTrigger>
            <TabsTrigger value="tipos">Tipos</TabsTrigger>
            <TabsTrigger value="alertas">Alertas</TabsTrigger>
          </TabsList>

          {/* Geração Diária */}
          <TabsContent value="diaria" className="space-y-6">
            {/* Filtros */}
            <Card className="glass-card border-primary/20">
              <CardHeader>
                <CardTitle className="text-lg">Filtros</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="text-sm font-medium text-muted-foreground mb-2 block">
                      Tipo de Visualização
                    </label>
                    <Select value={filterType} onValueChange={(value: any) => setFilterType(value)}>
                      <SelectTrigger className="bg-card border-border">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="total">Total Geral</SelectItem>
                        <SelectItem value="usina">Por Usina</SelectItem>
                        <SelectItem value="cliente">Por Cliente</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {filterType === "usina" && (
                    <div>
                      <label className="text-sm font-medium text-muted-foreground mb-2 block">
                        Selecione a Usina
                      </label>
                      <Select value={selectedUsina} onValueChange={setSelectedUsina}>
                        <SelectTrigger className="bg-card border-border">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {usinas.map((usina) => (
                            <SelectItem key={usina} value={usina}>
                              {usina}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  )}

                  {filterType === "cliente" && (
                    <div>
                      <label className="text-sm font-medium text-muted-foreground mb-2 block">
                        Selecione o Cliente
                      </label>
                      <Select value={selectedCliente} onValueChange={setSelectedCliente}>
                        <SelectTrigger className="bg-card border-border">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {clientes.map((cliente) => (
                            <SelectItem key={cliente} value={cliente}>
                              {cliente}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  )}

                  <div>
                    <label className="text-sm font-medium text-muted-foreground mb-2 block">
                      Data Inicial
                    </label>
                    <input
                      type="text"
                      value={startDate}
                      onChange={(e) => setStartDate(e.target.value)}
                      placeholder="DD/MM/YYYY"
                      className="w-full px-3 py-2 bg-card border border-border rounded-md text-foreground text-sm"
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium text-muted-foreground mb-2 block">
                      Data Final
                    </label>
                    <input
                      type="text"
                      value={endDate}
                      onChange={(e) => setEndDate(e.target.value)}
                      placeholder="DD/MM/YYYY"
                      className="w-full px-3 py-2 bg-card border border-border rounded-md text-foreground text-sm"
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Gráfico */}
            <Card className="glass-card border-primary/20">
              <CardHeader>
                <CardTitle className="text-2xl">Geração Diária de Energia</CardTitle>
                <p className="text-muted-foreground">
                  {filterType === "total"
                    ? "Evolução da geração total ao longo do período"
                    : filterType === "usina"
                    ? `Geração da usina ${selectedUsina}`
                    : `Geração do cliente ${selectedCliente}`}
                </p>
              </CardHeader>
              <CardContent>
                <div style={{ width: "100%", height: `${chartHeight}px` }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={geracaoDiariaChart}>
                    <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.30 0.05 250 / 0.2)" />
                    <XAxis
                      dataKey="data"
                      stroke="oklch(0.60 0.02 250)"
                      style={{ fontSize: "12px" }}
                    />
                    <YAxis
                      stroke="oklch(0.60 0.02 250)"
                      style={{ fontSize: "12px" }}
                      label={{
                        value: "Geração (MWh)",
                        angle: -90,
                        position: "insideLeft",
                        style: { fill: "oklch(0.60 0.02 250)" },
                      }}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "oklch(0.16 0.03 250)",
                        border: "1px solid oklch(0.30 0.05 250 / 0.3)",
                        borderRadius: "8px",
                      }}
                    />
                    <Legend />
                    <Line
                      type="monotone"
                      dataKey="real"
                      name="Geração Real (MWh)"
                      stroke="oklch(0.68 0.18 40)"
                      strokeWidth={3}
                      dot={{ fill: "oklch(0.68 0.18 40)", r: 5 }}
                      activeDot={{ r: 8 }}
                    />
                    <Line
                      type="monotone"
                      dataKey="prevista"
                      name="Geração Prevista (MWh)"
                      stroke="oklch(0.45 0.20 250)"
                      strokeWidth={2}
                      strokeDasharray="5 5"
                      dot={{ fill: "oklch(0.45 0.20 250)", r: 4 }}
                      activeDot={{ r: 7 }}
                    />
                    <Line
                      type="monotone"
                      dataKey="realAcum"
                      name="Acumulado Real (MWh)"
                      stroke="oklch(0.68 0.18 40)"
                      strokeWidth={2}
                      strokeDasharray="3 3"
                      dot={{ fill: "oklch(0.68 0.18 40)", r: 3 }}
                      activeDot={{ r: 6 }}
                    />
                    <Line
                      type="monotone"
                      dataKey="previstaAcum"
                      name="Acumulado Previsto (MWh)"
                      stroke="oklch(0.45 0.20 250)"
                      strokeWidth={2}
                      strokeDasharray="8 4"
                      dot={{ fill: "oklch(0.45 0.20 250)", r: 3 }}
                      activeDot={{ r: 6 }}
                    />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            {/* Tabela de Detalhes */}
            <Card className="glass-card border-primary/20">
              <CardHeader>
                <CardTitle className="text-2xl">Detalhes Diários com Acumulado</CardTitle>
                <p className="text-muted-foreground">
                  Geração real e prevista com valores acumulados e percentual de realização
                </p>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-border/50">
                        <th className="text-left py-3 px-4 text-muted-foreground font-medium">Data</th>
                        <th className="text-right py-3 px-4 text-muted-foreground font-medium">Real (MWh)</th>
                        <th className="text-right py-3 px-4 text-muted-foreground font-medium">Previsto (MWh)</th>
                        <th className="text-right py-3 px-4 text-muted-foreground font-medium">Real Acum. (MWh)</th>
                        <th className="text-right py-3 px-4 text-muted-foreground font-medium">Prev. Acum. (MWh)</th>
                        <th className="text-right py-3 px-4 text-muted-foreground font-medium">% Realização</th>
                      </tr>
                    </thead>
                    <tbody>
                      {geracaoDiariaChart.map((row, index) => {
                        const percentual = row.previstaAcum > 0 ? (row.realAcum / row.previstaAcum) * 100 : 0;
                        let statusColor = "text-red-400";
                        if (percentual >= 90) statusColor = "text-green-400";
                        else if (percentual >= 80) statusColor = "text-yellow-400";

                        return (
                          <tr key={index} className="border-b border-border/30 hover:bg-card/50">
                            <td className="py-3 px-4 text-foreground">{row.data}</td>
                            <td className="text-right py-3 px-4 text-foreground">{row.real.toFixed(1)}</td>
                            <td className="text-right py-3 px-4 text-foreground">{row.prevista.toFixed(1)}</td>
                            <td className="text-right py-3 px-4 text-foreground">{row.realAcum.toFixed(1)}</td>
                            <td className="text-right py-3 px-4 text-foreground">{row.previstaAcum.toFixed(1)}</td>
                            <td className={`text-right py-3 px-4 font-medium ${statusColor}`}>
                              {percentual.toFixed(1)}%
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Clientes */}
          <TabsContent value="clientes" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card className="glass-card border-primary/20">
                <CardHeader>
                  <CardTitle className="text-2xl">Geração por Cliente</CardTitle>
                  <p className="text-muted-foreground">Distribuição de geração entre clientes</p>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={400}>
                    <BarChart data={clientesChart}>
                      <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.30 0.05 250 / 0.2)" />
                      <XAxis dataKey="cliente" stroke="oklch(0.60 0.02 250)" angle={-45} textAnchor="end" height={100} />
                      <YAxis stroke="oklch(0.60 0.02 250)" />
                      <Tooltip contentStyle={{ backgroundColor: "oklch(0.16 0.03 250)", border: "1px solid oklch(0.30 0.05 250 / 0.3)", borderRadius: "8px" }} />
                      <Bar dataKey="geracao" fill="oklch(0.68 0.18 40)" name="Geração (MWh)" />
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              <Card className="glass-card border-primary/20">
                <CardHeader>
                  <CardTitle className="text-2xl">Número de Usinas por Cliente</CardTitle>
                  <p className="text-muted-foreground">Distribuição do portfólio</p>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={400}>
                    <BarChart data={clientesChart}>
                      <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.30 0.05 250 / 0.2)" />
                      <XAxis dataKey="cliente" stroke="oklch(0.60 0.02 250)" angle={-45} textAnchor="end" height={100} />
                      <YAxis stroke="oklch(0.60 0.02 250)" />
                      <Tooltip contentStyle={{ backgroundColor: "oklch(0.16 0.03 250)", border: "1px solid oklch(0.30 0.05 250 / 0.3)", borderRadius: "8px" }} />
                      <Bar dataKey="usinas" fill="oklch(0.45 0.20 250)" name="Número de Usinas" />
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Estados */}
          <TabsContent value="estados" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card className="glass-card border-primary/20">
                <CardHeader>
                  <CardTitle className="text-2xl">Geração por Estado</CardTitle>
                  <p className="text-muted-foreground">Top 10 estados</p>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={400}>
                    <BarChart data={estadosChart}>
                      <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.30 0.05 250 / 0.2)" />
                      <XAxis dataKey="estado" stroke="oklch(0.60 0.02 250)" />
                      <YAxis stroke="oklch(0.60 0.02 250)" />
                      <Tooltip contentStyle={{ backgroundColor: "oklch(0.16 0.03 250)", border: "1px solid oklch(0.30 0.05 250 / 0.3)", borderRadius: "8px" }} />
                      <Bar dataKey="geracao" fill="oklch(0.68 0.18 40)" name="Geração (MWh)" />
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              <Card className="glass-card border-primary/20">
                <CardHeader>
                  <CardTitle className="text-2xl">Número de Usinas por Estado</CardTitle>
                  <p className="text-muted-foreground">Distribuição geográfica</p>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={400}>
                    <BarChart data={estadosChart}>
                      <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.30 0.05 250 / 0.2)" />
                      <XAxis dataKey="estado" stroke="oklch(0.60 0.02 250)" />
                      <YAxis stroke="oklch(0.60 0.02 250)" />
                      <Tooltip contentStyle={{ backgroundColor: "oklch(0.16 0.03 250)", border: "1px solid oklch(0.30 0.05 250 / 0.3)", borderRadius: "8px" }} />
                      <Bar dataKey="usinas" fill="oklch(0.45 0.20 250)" name="Número de Usinas" />
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Top Usinas */}
          <TabsContent value="usinas" className="space-y-6">
            <Card className="glass-card border-primary/20">
              <CardHeader>
                <CardTitle className="text-2xl">Top 15 Usinas</CardTitle>
                <p className="text-muted-foreground">Maiores geradores do período</p>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={400}>
                  <BarChart data={topUsinasChart} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.30 0.05 250 / 0.2)" />
                    <XAxis type="number" stroke="oklch(0.60 0.02 250)" />
                    <YAxis dataKey="usina" type="category" stroke="oklch(0.60 0.02 250)" width={150} />
                    <Tooltip contentStyle={{ backgroundColor: "oklch(0.16 0.03 250)", border: "1px solid oklch(0.30 0.05 250 / 0.3)", borderRadius: "8px" }} />
                    <Bar dataKey="geracao" fill="oklch(0.68 0.18 40)" name="Geração (MWh)" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Tipos */}
          <TabsContent value="tipos" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card className="glass-card border-primary/20">
                <CardHeader>
                  <CardTitle className="text-2xl">Geração por Tipo</CardTitle>
                  <p className="text-muted-foreground">Distribuição por tecnologia</p>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={400}>
                    <PieChart>
                      <Pie
                        data={tiposChart}
                        dataKey="geracao"
                        nameKey="tipo"
                        cx="50%"
                        cy="50%"
                        outerRadius={120}
                        label
                      >
                        {tiposChart.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip contentStyle={{ backgroundColor: "oklch(0.16 0.03 250)", border: "1px solid oklch(0.30 0.05 250 / 0.3)", borderRadius: "8px" }} />
                    </PieChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              <Card className="glass-card border-primary/20">
                <CardHeader>
                  <CardTitle className="text-2xl">Número de Usinas por Tipo</CardTitle>
                  <p className="text-muted-foreground">Distribuição do portfólio</p>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={400}>
                    <PieChart>
                      <Pie
                        data={tiposChart}
                        dataKey="usinas"
                        nameKey="tipo"
                        cx="50%"
                        cy="50%"
                        outerRadius={120}
                        label
                      >
                        {tiposChart.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip contentStyle={{ backgroundColor: "oklch(0.16 0.03 250)", border: "1px solid oklch(0.30 0.05 250 / 0.3)", borderRadius: "8px" }} />
                    </PieChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Alertas */}
          <TabsContent value="alertas" className="space-y-6">
            <AlertasTab />
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
