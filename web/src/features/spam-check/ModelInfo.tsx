import { AlertCircle, CheckCircle2, Cpu } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { formatPercent } from "@/lib/utils";

import { useHealth } from "./hooks";

const METRIC_LABELS: Record<string, string> = {
  accuracy: "Accuracy",
  precision: "Precision",
  recall: "Recall",
  f1: "F1",
};

export function ModelInfo() {
  const { data, isLoading, isError } = useHealth();

  if (isLoading) {
    return <div className="h-6 w-56 animate-pulse rounded bg-muted" aria-hidden />;
  }

  if (isError || !data) {
    return (
      <Badge variant="spam">
        <AlertCircle className="h-3.5 w-3.5" />
        API offline — start it with <code className="font-mono">uvicorn api.main:app</code>
      </Badge>
    );
  }

  return (
    <div className="flex flex-wrap items-center justify-center gap-2">
      <Badge variant="safe">
        <CheckCircle2 className="h-3.5 w-3.5" />
        API connected
      </Badge>
      <Badge>
        <Cpu className="h-3.5 w-3.5" />
        {data.model_name}
      </Badge>
      {Object.entries(METRIC_LABELS).map(([key, label]) => (
        <Badge key={key} variant="outline">
          {label} <span className="font-semibold text-foreground">{formatPercent(data.test_metrics[key])}</span>
        </Badge>
      ))}
    </div>
  );
}
