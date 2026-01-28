import { useSuppliers, useCreateSupplier, useAddSupplierRule } from "@/hooks/use-suppliers";
import { useCostCenters } from "@/hooks/use-cost-centers";
import { useState } from "react";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger,
  DialogDescription
} from "@/components/ui/dialog";
import { Plus, Building2 } from "lucide-react";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useForm } from "react-hook-form";
import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

export default function Suppliers() {
  const { data: suppliers, isLoading } = useSuppliers();
  const { mutate: createSupplier, isPending: isCreating } = useCreateSupplier();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const { register, handleSubmit, reset } = useForm();
  const [selectedSupplierId, setSelectedSupplierId] = useState<number | null>(null);

  const onSubmit = (data: any) => {
    createSupplier(data, {
      onSuccess: () => {
        setIsDialogOpen(false);
        reset();
      }
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Suppliers</h1>
          <p className="text-slate-500">Manage supplier database and apportionment rules.</p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="w-4 h-4 mr-2" />
              Add Supplier
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add New Supplier</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div className="space-y-2">
                <Label>Name</Label>
                <Input {...register("name")} required placeholder="Supplier Name Ltd." />
              </div>
              <div className="space-y-2">
                <Label>CNPJ</Label>
                <Input {...register("cnpj")} placeholder="00.000.000/0000-00" />
              </div>
              <Button type="submit" className="w-full" disabled={isCreating}>
                {isCreating ? "Creating..." : "Create Supplier"}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>All Suppliers</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>CNPJ</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {isLoading ? (
                    [1,2,3].map(i => (
                      <TableRow key={i}>
                        <TableCell><Skeleton className="h-4 w-32" /></TableCell>
                        <TableCell><Skeleton className="h-4 w-24" /></TableCell>
                        <TableCell><Skeleton className="h-8 w-16 ml-auto" /></TableCell>
                      </TableRow>
                    ))
                  ) : (
                    suppliers?.map((supplier) => (
                      <TableRow 
                        key={supplier.id}
                        className={selectedSupplierId === supplier.id ? "bg-blue-50" : ""}
                        onClick={() => setSelectedSupplierId(supplier.id)}
                      >
                        <TableCell className="font-medium">{supplier.name}</TableCell>
                        <TableCell>{supplier.cnpj || "-"}</TableCell>
                        <TableCell className="text-right">
                          <Button 
                            variant="ghost" 
                            size="sm"
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedSupplierId(supplier.id);
                            }}
                          >
                            Manage Rules
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>

        <div className="lg:col-span-1">
          {selectedSupplierId ? (
            <SupplierRulesPanel supplierId={selectedSupplierId} />
          ) : (
            <div className="h-full flex flex-col items-center justify-center p-8 text-center bg-slate-50 rounded-xl border border-dashed border-slate-300">
              <Building2 className="w-12 h-12 text-slate-300 mb-4" />
              <p className="text-slate-500 font-medium">Select a supplier to manage their cost center rules</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function SupplierRulesPanel({ supplierId }: { supplierId: number }) {
  const { data: costCenters } = useCostCenters();
  const { mutate: addRule, isPending } = useAddSupplierRule();
  const [percentage, setPercentage] = useState("");
  const [costCenterId, setCostCenterId] = useState("");

  const handleAddRule = () => {
    if (!percentage || !costCenterId) return;
    addRule({
      supplierId,
      costCenterId: parseInt(costCenterId),
      percentage: percentage,
    }, {
      onSuccess: () => {
        setPercentage("");
        setCostCenterId("");
      }
    });
  };

  return (
    <Card className="h-full border-l-4 border-l-blue-500">
      <CardHeader>
        <CardTitle className="text-lg">Apportionment Rules</CardTitle>
        <DialogDescription>
          Automatically split costs for this supplier.
        </DialogDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-4 bg-slate-50 p-4 rounded-lg">
          <div className="space-y-2">
            <Label>Cost Center</Label>
            <Select value={costCenterId} onValueChange={setCostCenterId}>
              <SelectTrigger>
                <SelectValue placeholder="Select..." />
              </SelectTrigger>
              <SelectContent>
                {costCenters?.map(cc => (
                  <SelectItem key={cc.id} value={cc.id.toString()}>
                    {cc.code} - {cc.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label>Percentage (%)</Label>
            <Input 
              type="number" 
              placeholder="50" 
              value={percentage} 
              onChange={e => setPercentage(e.target.value)}
            />
          </div>
          <Button onClick={handleAddRule} disabled={isPending} className="w-full">
            Add Rule
          </Button>
        </div>
        
        <Separator />

        <div className="space-y-2">
          <h4 className="text-sm font-semibold text-slate-900">Current Rules</h4>
          <p className="text-xs text-slate-500 italic">
            This functionality requires the backend to return rules with suppliers. 
            Currently implemented as CRUD example.
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
