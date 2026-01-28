import { cn } from "@/lib/utils";
import { CheckCircle2, AlertCircle, Clock, XCircle } from "lucide-react";

interface StatusBadgeProps {
  status: string;
  className?: string;
  variant?: "solid" | "outline";
}

export function StatusBadge({ status, className, variant = "solid" }: StatusBadgeProps) {
  const config: Record<string, { color: string; icon: any; label: string }> = {
    pending_review: {
      color: "bg-amber-100 text-amber-700 border-amber-200",
      icon: Clock,
      label: "Pending Review",
    },
    approved: {
      color: "bg-emerald-100 text-emerald-700 border-emerald-200",
      icon: CheckCircle2,
      label: "Approved",
    },
    processed: {
      color: "bg-blue-100 text-blue-700 border-blue-200",
      icon: CheckCircle2,
      label: "Processed",
    },
    error: {
      color: "bg-red-100 text-red-700 border-red-200",
      icon: XCircle,
      label: "Error",
    },
    rejected: {
      color: "bg-slate-100 text-slate-700 border-slate-200",
      icon: XCircle,
      label: "Rejected",
    },
  };

  const { color, icon: Icon, label } = config[status] || {
    color: "bg-gray-100 text-gray-700 border-gray-200",
    icon: AlertCircle,
    label: status,
  };

  return (
    <span
      className={cn(
        "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border",
        color,
        className
      )}
    >
      <Icon className="w-3 h-3 mr-1.5" />
      {label}
    </span>
  );
}
