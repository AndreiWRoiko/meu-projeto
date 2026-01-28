import { InvoiceUpload } from "@/components/InvoiceUpload";
import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";

export default function UploadPage() {
  const [, setLocation] = useLocation();

  return (
    <div className="space-y-8 max-w-3xl mx-auto py-12">
      <div className="flex items-center gap-4">
        <Link href="/invoices">
          <Button variant="ghost" size="icon">
            <ArrowLeft className="w-5 h-5" />
          </Button>
        </Link>
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Upload Invoices</h1>
          <p className="text-slate-500">Process PDF invoices automatically.</p>
        </div>
      </div>

      <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-200">
        <InvoiceUpload onUploadComplete={() => setLocation("/invoices")} />
      </div>
    </div>
  );
}
