import React, { useState, useCallback } from "react";
import Header from "@/components/Header";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { AlertTriangle, Shield, Clock, Cpu } from "lucide-react";
import { useRealtime } from "@/hooks/useRealtime";

type ModelPrediction = {
  label: string;
  confidence: number; // 0.0 - 1.0
};

type Detection = {
  id: string;
  timestamp: string;
  sourceIP: string;
  destIP: string;
  destinationPort: string | number;
  severity: string;
  status: string;

  // Per-model outputs
  randomForest: ModelPrediction;
  lightgbm: ModelPrediction;
  xgboost: ModelPrediction;

  // Final decision (sourced from XGBoost, the deployed production model)
  finalPrediction: string;
  finalConfidence: number;
};

const initialDetections: Detection[] = [
  // Example rows left empty intentionally — populated live via WebSocket.
];

const getSeverityColor = (severity: string) => {
  switch (severity) {
    case "critical":
      return "bg-destructive text-destructive-foreground";
    case "high":
      return "bg-destructive/70 text-destructive-foreground";
    case "medium":
      return "bg-warning-glow/70 text-foreground";
    default:
      return "bg-muted text-muted-foreground";
  }
};

const getStatusIcon = (status: string) => {
  return status === "blocked" ? <Shield className="h-4 w-4" /> : <AlertTriangle className="h-4 w-4" />;
};

const emptyModelPrediction: ModelPrediction = { label: "Unknown", confidence: 0 };

// Small reusable cell for a model's label + confidence, stacked.
const ModelCell = ({
  prediction,
  active = false,
}: {
  prediction: ModelPrediction;
  active?: boolean;
}) => (
  <div className={active ? "flex flex-col gap-0.5" : "flex flex-col gap-0.5 text-muted-foreground"}>
    <span className={active ? "font-semibold text-cyan-400" : "font-medium text-foreground"}>
      {prediction.label}
    </span>
    <span className={active ? "text-xs text-cyan-400/80" : "text-xs text-muted-foreground"}>
      {(prediction.confidence * 100).toFixed(2)}%
    </span>
  </div>
);

const Detections = () => {
  const [detections, setDetections] = useState<Detection[]>(initialDetections);
  const [totalThreats, setTotalThreats] = useState<number>(127);
  const [blocked, setBlocked] = useState<number>(89);
  const [avgResponse, setAvgResponse] = useState<number>(0.23);

  /**
   * handleMessage will be invoked by useRealtime hook on every
   * backend websocket message.
   *
   * Expected message shape:
   * {
   *   event: 'detection',
   *   payload: {
   *     id, pred_label, score, severity,
   *     models: {
   *       "Random Forest": { label, confidence },
   *       "LightGBM": { label, confidence },
   *       "XGBoost": { label, confidence }
   *     },
   *     features: { src_ip, dst_ip, destination_port },
   *     timestamp
   *   }
   * }
   */
  const handleMessage = useCallback(
    (msg: any) => {
      try {
        if (!msg || typeof msg !== "object") return;

        const data = msg;

        if (data.event === "detection" && data.payload) {
          const p = data.payload;
          const severity = p.severity || "medium";
          const features = p.features || {};
          const models = p.models || {};
          const timestamp = p.timestamp || new Date().toISOString();

          const parsePrediction = (m: any): ModelPrediction => {
            if (!m) return emptyModelPrediction;
            const label = m.label || "Unknown";
            const confidence =
              typeof m.confidence === "number" ? m.confidence : parseFloat(m.confidence || "0");
            return { label, confidence: isNaN(confidence) ? 0 : confidence };
          };

          const randomForest = parsePrediction(models["Random Forest"]);
          const lightgbm = parsePrediction(models["LightGBM"]);
          const xgboost = parsePrediction(models["XGBoost"]);

          // Final decision is sourced from XGBoost — the deployed production model.
          const finalPrediction = xgboost.label;
          const finalConfidence = xgboost.confidence;

          const newId = `DET-${String(Date.now()).slice(-6)}`;
          const newRow: Detection = {
            id: newId,
            timestamp,
            sourceIP: features.src_ip || features.sourceIP || "10.0.0.1",
            destIP: features.dst_ip || features.destIP || "10.0.0.5",
            destinationPort: features.destination_port ?? features.dst_port ?? "-",
            severity,
            status: severity === "high" || severity === "critical" ? "blocked" : "monitoring",
            randomForest,
            lightgbm,
            xgboost,
            finalPrediction,
            finalConfidence,
          };

          // update metrics
          setTotalThreats((t) => t + 1);
          if (newRow.status === "blocked") setBlocked((b) => b + 1);

          // update avgResponse slightly (simulated) — replace with real value if present
          setAvgResponse((r) => {
            const jitter = Math.random() * 0.05;
            const next = parseFloat((r + jitter).toFixed(2));
            return next;
          });

          // prepend to list, keep only last 10
          setDetections((prev) => [newRow, ...prev].slice(0, 10));
        }
      } catch (err) {
        // console.warn("Realtime message parse error:", err);
      }
    },
    []
  );

  // register the realtime listener (useRealtime should attach to your ws and call handler)
  useRealtime(handleMessage);

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="container mx-auto px-6 py-8">
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-foreground mb-2">Real-time Detections</h2>
          <p className="text-muted-foreground">Live intrusion detection and threat monitoring</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card className="p-6 bg-card border-border shadow-[0_0_20px_-5px_hsl(var(--danger-glow))]">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground mb-1">Total Threats</p>
                <p className="text-3xl font-bold text-foreground">{totalThreats}</p>
                <p className="text-xs text-muted-foreground mt-1">Last 24 hours</p>
              </div>
              <AlertTriangle className="h-8 w-8 text-destructive" />
            </div>
          </Card>

          <Card className="p-6 bg-card border-border shadow-[0_0_20px_-5px_hsl(var(--success-glow))]">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground mb-1">Blocked</p>
                <p className="text-3xl font-bold text-foreground">{blocked}</p>
                <p className="text-xs text-muted-foreground mt-1">70% blocked rate</p>
              </div>
              <Shield className="h-8 w-8 text-accent" />
            </div>
          </Card>

          <Card className="p-6 bg-card border-border shadow-[0_0_20px_-5px_hsl(var(--cyber-glow))]">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground mb-1">Avg Response</p>
                <p className="text-3xl font-bold text-foreground">{avgResponse.toFixed(2)}s</p>
                <p className="text-xs text-muted-foreground mt-1">Detection latency</p>
              </div>
              <Clock className="h-8 w-8 text-primary" />
            </div>
          </Card>
        </div>

        <Card className="p-6 bg-card border-border">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xl font-bold text-foreground">Recent Detections</h3>
            <div className="flex items-center gap-2 text-xs text-cyan-400">
              <Cpu className="h-4 w-4" />
              <span>XGBoost is the active production model</span>
            </div>
          </div>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Time</TableHead>
                  <TableHead>Source IP</TableHead>
                  <TableHead>Destination IP</TableHead>
                  <TableHead>Port</TableHead>
                  <TableHead>Random Forest</TableHead>
                  <TableHead>LightGBM</TableHead>
                  <TableHead>
                    <div className="flex items-center gap-1.5">
                      <span className="text-cyan-400">XGBoost</span>
                      <Badge className="bg-cyan-500/20 text-cyan-400 border border-cyan-500/40 text-[10px] px-1.5 py-0">
                        Active Model
                      </Badge>
                    </div>
                  </TableHead>
                  <TableHead>Final Decision</TableHead>
                  <TableHead>Severity</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {detections.map((detection) => (
                  <TableRow key={detection.id}>
                    <TableCell className="text-sm whitespace-nowrap">{detection.timestamp}</TableCell>
                    <TableCell className="font-mono text-sm">{detection.sourceIP}</TableCell>
                    <TableCell className="font-mono text-sm">{detection.destIP}</TableCell>
                    <TableCell className="font-mono text-sm">{detection.destinationPort}</TableCell>
                    <TableCell>
                      <ModelCell prediction={detection.randomForest} />
                    </TableCell>
                    <TableCell>
                      <ModelCell prediction={detection.lightgbm} />
                    </TableCell>
                    <TableCell className="bg-cyan-500/5 border-l border-r border-cyan-500/20">
                      <ModelCell prediction={detection.xgboost} active />
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-col gap-0.5">
                        <span className="font-semibold text-foreground">{detection.finalPrediction}</span>
                        <span className="text-xs text-muted-foreground">
                          {(detection.finalConfidence * 100).toFixed(2)}%
                        </span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-col gap-1.5">
                        <Badge className={getSeverityColor(detection.severity)}>{detection.severity}</Badge>
                        <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                          {getStatusIcon(detection.status)}
                          <span className="capitalize">{detection.status}</span>
                        </div>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </Card>
      </main>
    </div>
  );
};

export default Detections;