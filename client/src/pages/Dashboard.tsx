import { useInvoices } from "@/hooks/use-invoices";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { format } from "date-fns";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend
} from "recharts";
import { DollarSign, FileText, AlertCircle, CheckCircle2 } from "lucide-react";
import { StatusBadge } from "@/components/StatusBadge";
import { Skeleton } from "@/components/ui/skeleton";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";

const StatCard = ({ title, value, icon: Icon, color, loading }: any) => (
  <Card className="hover:shadow-lg transition-all duration-300">
    <CardContent className="p-6">
      <div className="flex items-center justify-between space-x-4">
        <div className="flex flex-col space-y-1">
          <span className="text-sm font-medium text-muted-foreground">
            {title}
          </span>
          {loading ? (
            <Skeleton className="h-8 w-24" />
          ) : (
            <span className="text-2xl font-bold tracking-tight">{value}</span>
          )}
        </div>
        <div className={`p-3 rounded-xl ${color}`}>
          <Icon className="w-5 h-5 text-white" />
        </div>
      </div>
    </CardContent>
  </Card>
);

export default function Dashboard() {
  const { data: invoices, isLoading } = useInvoices();

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[...Array(4)].map((_, i) => (
            <Skeleton key={i} className="h-32 rounded-xl" />
          ))}
        </div>
        <Skeleton className="h-[400px] rounded-xl" />
      </div>
    );
  }

  const stats = {
    total: invoices?.length || 0,
    amount: invoices?.reduce((sum, inv) => sum + Number(inv.totalAmount || 0), 0) || 0,
    pending: invoices?.filter(i => i.status === 'pending_review').length || 0,
    approved: invoices?.filter(i => i.status === 'approved').length || 0,
  };

  const statusData = [
    { name: 'Pending', value: stats.pending, color: '#f59e0b' },
    { name: 'Approved', value: stats.approved, color: '#10b981' },
    { name: 'Processed', value: invoices?.filter(i => i.status === 'processed').length || 0, color: '#3b82f6' },
    { name: 'Error', value: invoices?.filter(i => i.status === 'error').length || 0, color: '#ef4444' },
  ].filter(d => d.value > 0);

  // Group by date for bar chart (last 7 days)
  const recentInvoices = invoices?.slice(0, 5) || [];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-slate-900">Overview</h1>
        <p className="text-slate-500 mt-2">Welcome back. Here's what's happening with your invoices.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Total Invoices"
          value={stats.total}
          icon={FileText}
          color="bg-blue-500"
          loading={isLoading}
        />
        <StatCard
          title="Total Amount"
          value={`$${stats.amount.toLocaleString()}`}
          icon={DollarSign}
          color="bg-emerald-500"
          loading={isLoading}
        />
        <StatCard
          title="Pending Review"
          value={stats.pending}
          icon={AlertCircle}
          color="bg-amber-500"
          loading={isLoading}
        />
        <StatCard
          title="Processed"
          value={invoices?.filter(i => i.status === 'processed').length || 0}
          icon={CheckCircle2}
          color="bg-purple-500"
          loading={isLoading}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <Card className="col-span-2">
          <CardHeader>
            <CardTitle>Invoice Status Distribution</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={statusData} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                  <XAxis type="number" />
                  <YAxis dataKey="name" type="category" width={100} />
                  <Tooltip />
                  <Bar dataKey="value" radius={[0, 4, 4, 0]}>
                    {statusData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card className="col-span-1">
          <CardHeader>
            <CardTitle>Recent Activity</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              {recentInvoices.map((inv) => (
                <div key={inv.id} className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center">
                      <FileText className="w-5 h-5 text-slate-500" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-slate-900 truncate max-w-[120px]">
                        {inv.supplierName || "Unknown Supplier"}
                      </p>
                      <p className="text-xs text-slate-500">
                        {inv.createdAt ? format(new Date(inv.createdAt), "MMM d") : "-"}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-bold text-slate-900">
                      ${Number(inv.totalAmount).toLocaleString()}
                    </p>
                    <StatusBadge status={inv.status} variant="outline" className="scale-75 origin-right" />
                  </div>
                </div>
              ))}
              <Link href="/invoices">
                <Button variant="outline" className="w-full mt-4">View All Invoices</Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
