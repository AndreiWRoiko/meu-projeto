import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { CheckCircle2, Zap, Shield, ArrowRight } from "lucide-react";

export default function Landing() {
  const handleLogin = () => {
    window.location.href = "/api/login";
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <nav className="border-b bg-white/80 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold">P</span>
            </div>
            <span className="font-display font-bold text-xl tracking-tight">Protheus Auto</span>
          </div>
          <Button onClick={handleLogin}>Log In</Button>
        </div>
      </nav>

      <main className="flex-1">
        {/* Hero */}
        <div className="relative overflow-hidden pt-16 pb-24 lg:pt-32">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
            <div className="text-center max-w-3xl mx-auto">
              <h1 className="text-4xl lg:text-6xl font-display font-bold tracking-tight text-slate-900 mb-6">
                Automate your invoice <br/>
                <span className="text-blue-600">processing workflow</span>
              </h1>
              <p className="text-lg text-slate-600 mb-8 leading-relaxed">
                Stop manual data entry. Extract data from PDFs, automate cost center allocation, and integrate directly with Protheus ERP.
              </p>
              <div className="flex items-center justify-center gap-4">
                <Button size="lg" className="h-12 px-8 text-base shadow-xl shadow-blue-500/20" onClick={handleLogin}>
                  Get Started
                  <ArrowRight className="ml-2 w-4 h-4" />
                </Button>
                <Button size="lg" variant="outline" className="h-12 px-8 text-base">
                  View Demo
                </Button>
              </div>
            </div>
          </div>
          
          {/* Background decoration */}
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full max-w-7xl z-0 pointer-events-none opacity-40">
            <div className="absolute top-20 left-10 w-72 h-72 bg-blue-400 rounded-full mix-blend-multiply filter blur-3xl animate-blob"></div>
            <div className="absolute top-20 right-10 w-72 h-72 bg-purple-400 rounded-full mix-blend-multiply filter blur-3xl animate-blob animation-delay-2000"></div>
          </div>
        </div>

        {/* Features */}
        <div className="bg-white py-24 border-t border-slate-100">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
              <div className="space-y-4">
                <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                  <Zap className="w-6 h-6" />
                </div>
                <h3 className="text-xl font-bold">Smart Extraction</h3>
                <p className="text-slate-600">Automatically extracts supplier details, dates, amounts, and line items from PDF invoices with high accuracy.</p>
              </div>
              <div className="space-y-4">
                <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <h3 className="text-xl font-bold">Validation Rules</h3>
                <p className="text-slate-600">Pre-validate data against your business rules before it ever reaches your ERP system.</p>
              </div>
              <div className="space-y-4">
                <div className="w-12 h-12 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center">
                  <Shield className="w-6 h-6" />
                </div>
                <h3 className="text-xl font-bold">Secure Storage</h3>
                <p className="text-slate-600">Enterprise-grade security for your financial documents with role-based access control.</p>
              </div>
            </div>
          </div>
        </div>
      </main>

      <footer className="bg-slate-900 text-slate-400 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <p>&copy; 2024 Protheus Automation. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
