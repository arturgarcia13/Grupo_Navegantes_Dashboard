import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

interface TopPricesTableProps {
  data: { valor: number; count: number }[];
}

export function TopPricesTable({ data }: TopPricesTableProps) {
  const maxCount = Math.max(...data.map((d) => d.count));

  return (
    <Table>
      <TableHeader>
        <TableRow className="border-border">
          <TableHead className="text-muted-foreground">#</TableHead>
          <TableHead className="text-muted-foreground">Valor</TableHead>
          <TableHead className="text-muted-foreground">Ocorrências</TableHead>
          <TableHead className="text-muted-foreground w-[100px]">Frequência</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {data.map((item, index) => (
          <TableRow key={index} className="border-border">
            <TableCell className="font-medium text-muted-foreground">
              {index + 1}
            </TableCell>
            <TableCell className="font-mono font-medium">
              R$ {item.valor.toFixed(2)}
            </TableCell>
            <TableCell>{item.count}x</TableCell>
            <TableCell>
              <div className="flex items-center gap-2">
                <div className="flex-1 h-2 bg-muted rounded-full overflow-hidden">
                  <div
                    className="h-full bg-primary rounded-full transition-all"
                    style={{ width: `${(item.count / maxCount) * 100}%` }}
                  />
                </div>
              </div>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
