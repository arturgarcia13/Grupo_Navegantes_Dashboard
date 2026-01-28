import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Calendar, CreditCard, Store, Filter } from "lucide-react";

interface FilterBarProps {
  meses: string[];
  tiposVenda: string[];
  lojas: string[];
  selectedMes: string;
  selectedTipo: string;
  selectedLoja: string;
  onMesChange: (value: string) => void;
  onTipoChange: (value: string) => void;
  onLojaChange: (value: string) => void;
}

export function FilterBar({
  meses,
  tiposVenda,
  lojas,
  selectedMes,
  selectedTipo,
  selectedLoja,
  onMesChange,
  onTipoChange,
  onLojaChange,
}: FilterBarProps) {
  return (
    <div className="flex flex-wrap items-center gap-4 rounded-xl border border-border bg-card p-4 shadow-card animate-fade-in">
      <div className="flex items-center gap-2 text-muted-foreground">
        <Filter className="h-4 w-4" />
        <span className="text-sm font-medium">Filtros:</span>
      </div>
      
      <div className="flex items-center gap-2">
        <Calendar className="h-4 w-4 text-muted-foreground" />
        <Select value={selectedMes} onValueChange={onMesChange}>
          <SelectTrigger className="w-[140px] border-border bg-background">
            <SelectValue placeholder="Mês" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="Todos">Todos os meses</SelectItem>
            {meses.map((mes) => (
              <SelectItem key={mes} value={mes}>
                {mes}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="flex items-center gap-2">
        <CreditCard className="h-4 w-4 text-muted-foreground" />
        <Select value={selectedTipo} onValueChange={onTipoChange}>
          <SelectTrigger className="w-[140px] border-border bg-background">
            <SelectValue placeholder="Pagamento" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="Todos">Todos</SelectItem>
            {tiposVenda.map((tipo) => (
              <SelectItem key={tipo} value={tipo}>
                {tipo}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="flex items-center gap-2">
        <Store className="h-4 w-4 text-muted-foreground" />
        <Select value={selectedLoja} onValueChange={onLojaChange}>
          <SelectTrigger className="w-[160px] border-border bg-background">
            <SelectValue placeholder="Loja" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="Todas">Todas as lojas</SelectItem>
            {lojas.map((loja) => (
              <SelectItem key={loja} value={loja}>
                {loja}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </div>
  );
}
