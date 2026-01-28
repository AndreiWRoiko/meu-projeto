import { useParams, Link } from "wouter";
import { useInvoice, useUpdateInvoice } from "@/hooks/use-invoices";
import { useCostCenters } from "@/hooks/use-cost-centers";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { StatusBadge } from "@/components/StatusBadge";
import { ArrowLeft, Save, FileText, AlertTriangle, Plus, Trash2 } from "lucide-react";
import { useState, useEffect } from "react";
import { useForm, useFieldArray } from "react-hook-form";
import { format } from "date-fns";
import { Separator } from "@/components/ui/separator";

export default function InvoiceDetail() {
  const { id } = useParams<{ id: string }>();
  const invoiceId = parseInt(id || "0");
  const { data: invoice, isLoading } = useInvoice(invoiceId);
  const { data: costCenters } = useCostCenters();
  const { mutate: updateInvoice, isPending: isSaving } = useUpdateInvoice();
  
  const form = useForm({
    defaultValues: {
      number: "",
      supplierName: "",
      issueDate: "",
      dueDate: "",
      totalAmount: 0,
      items: [{ costCenterId: "", amount: 0, description: "" }]
    }
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "items"
  });

  useEffect(() => {
    if (invoice) {
      form.reset({
        number: invoice.number || "",
        supplierName: invoice.supplierName || "",
        issueDate: invoice.issueDate ? format(new Date(invoice.issueDate), 'yyyy-MM-dd') : "",
        dueDate: invoice.dueDate ? format(new Date(invoice.dueDate), 'yyyy-MM-dd') : "",
        totalAmount: Number(invoice.totalAmount),
        items: invoice.items?.length 
          ? invoice.items.map((i: any) => ({
              costCenterId: i.costCenterId?.toString() || "",
              amount: Number(i.amount),
              description: i.description || ""
            }))
          : [{ costCenterId: "", amount: Number(invoice.totalAmount), description: "Full amount" }]
      });
    }
  }, [invoice, form]);

  const onSubmit = (data: any) => {
    updateInvoice({
      id: invoiceId,
      number: data.number,
      supplierName: data.supplierName,
      issueDate: data.issueDate,
      dueDate: data.dueDate,
      totalAmount: Number(data.totalAmount),
      items: data.items.map((i: any) => ({
        ...i,
        costCenterId: i.costCenterId ? parseInt(i.costCenterId) : undefined,
        amount: Number(i.amount)
      }))
    });
  };

  if (isLoading) {
    return <div className="p-8"><Skeleton className="h-96 w-full rounded-xl" /></div>;
  }

  if (!invoice) return <div>Invoice not found</div>;

  const totalAllocated = form.watch("items").reduce((sum, item) => sum + Number(item.amount || 0), 0);
  const remaining = Number(form.watch("totalAmount")) - totalAllocated;

  return (
    <div className="h-[calc(100vh-4rem)] flex flex-col md:flex-row gap-6">
      {/* Left Pane: PDF Preview */}
      <div className="w-full md:w-1/2 h-full bg-slate-100 rounded-xl border border-slate-200 overflow-hidden flex flex-col">
        <div className="bg-white p-3 border-b flex items-center justify-between">
          <Link href="/invoices">
            <Button variant="ghost" size="sm" className="text-slate-500">
              <ArrowLeft className="w-4 h-4 mr-2" /> Back
            </Button>
          </Link>
          <span className="text-sm font-medium text-slate-600 truncate">{invoice.fileName}</span>
        </div>
        <div className="flex-1 flex items-center justify-center bg-slate-50 relative">
          {invoice.fileUrl ? (
            <iframe src={invoice.fileUrl} className="w-full h-full" title="Invoice PDF" />
          ) : (
            <div className="text-center text-slate-400">
              <FileText className="w-16 h-16 mx-auto mb-4 opacity-50" />
              <p>Preview not available</p>
            </div>
          )}
        </div>
      </div>

      {/* Right Pane: Form & Data */}
      <div className="w-full md:w-1/2 h-full overflow-y-auto pr-2 custom-scrollbar">
        <div className="space-y-6 pb-20">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-slate-900">Invoice Details</h1>
              <div className="mt-1 flex items-center gap-2">
                <StatusBadge status={invoice.status} />
                <span className="text-sm text-slate-500">ID: #{invoice.id}</span>
              </div>
            </div>
            <Button onClick={form.handleSubmit(onSubmit)} disabled={isSaving}>
              {isSaving ? "Saving..." : "Save Changes"}
              <Save className="w-4 h-4 ml-2" />
            </Button>
          </div>

          {invoice.validationNotes && invoice.validationNotes.length > 0 && (
            <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
              <div className="flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-amber-600 mt-0.5" />
                <div>
                  <h3 className="font-medium text-amber-900">Validation Warnings</h3>
                  <ul className="mt-1 list-disc list-inside text-sm text-amber-800">
                    {invoice.validationNotes.map((note: string, idx: number) => (
                      <li key={idx}>{note}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          )}

          <Card>
            <CardHeader>
              <CardTitle>Extracted Data</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Invoice Number</Label>
                  <Input {...form.register("number")} />
                </div>
                <div className="space-y-2">
                  <Label>Supplier</Label>
                  <Input {...form.register("supplierName")} />
                </div>
                <div className="space-y-2">
                  <Label>Issue Date</Label>
                  <Input type="date" {...form.register("issueDate")} />
                </div>
                <div className="space-y-2">
                  <Label>Due Date</Label>
                  <Input type="date" {...form.register("dueDate")} />
                </div>
                <div className="col-span-2 space-y-2">
                  <Label>Total Amount</Label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500">$</span>
                    <Input 
                      type="number" 
                      step="0.01" 
                      className="pl-7 font-mono font-medium" 
                      {...form.register("totalAmount")} 
                    />
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>Cost Apportionment</CardTitle>
              <Button size="sm" variant="outline" onClick={() => append({ costCenterId: "", amount: 0, description: "" })}>
                <Plus className="w-4 h-4 mr-2" /> Add Split
              </Button>
            </CardHeader>
            <CardContent className="space-y-4">
              {fields.map((field, index) => (
                <div key={field.id} className="flex gap-3 items-start animate-enter" style={{ animationDelay: `${index * 50}ms` }}>
                  <div className="flex-1 space-y-2">
                    {index === 0 && <Label className="text-xs">Cost Center</Label>}
                    <Select 
                      value={form.watch(`items.${index}.costCenterId`)}
                      onValueChange={(val) => form.setValue(`items.${index}.costCenterId`, val)}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select Cost Center" />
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
                  <div className="w-32 space-y-2">
                    {index === 0 && <Label className="text-xs">Amount</Label>}
                    <Input 
                      type="number" 
                      step="0.01"
                      {...form.register(`items.${index}.amount`)}
                    />
                  </div>
                  <div className="pt-8">
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      onClick={() => remove(index)}
                      className="text-slate-400 hover:text-red-600"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              ))}
              
              <Separator />
              
              <div className="flex justify-between items-center text-sm font-medium">
                <span className="text-slate-500">Allocated:</span>
                <span className={remaining !== 0 ? "text-red-600" : "text-green-600"}>
                  {totalAllocated.toFixed(2)} / {Number(form.watch("totalAmount")).toFixed(2)}
                </span>
              </div>
              {remaining !== 0 && (
                <p className="text-xs text-red-500 text-right">
                  Remaining: {remaining.toFixed(2)}
                </p>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
