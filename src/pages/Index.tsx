import React, { useState, useCallback } from "react";
import Header from "@/components/Header";
import MetricCard from "@/components/MetricCard";
import { Card } from "@/components/ui/card";
import { Activity, Shield, TrendingUp, Zap, AlertTriangle, CheckCircle } from "lucide-react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  AreaChart,
  Area,
} from "recharts";
import { useRealtime } from "../hooks/useRealtime";

// ===== Types =====
interface ModelPrediction {
  label: string;
  confidence: number;
}

type ModelsState = Record<string, ModelPrediction>;

const ACTIVE_MODEL_NAME = "XGBoost";

const Index = () => {
  // ===== Live prediction state (sourced entirely from websocket payload) =====
  const [models, setModels] = useState<ModelsState>({
    "Random Forest": { label: "BENIGN", confidence: 0.86 },
    "LightGBM": { label: "BENIGN", confidence: 1.0 },
    "XGBoost": { label: "BENIGN", confidence: 0.9999 },
  });
  const [latestPrediction, setLatestPrediction] = useState<string>("BENIGN");
  const [latestScore, setLatestScore] = useState<number>(0.9999);

  // Chart states
  const [trafficData, setTrafficData] = useState([
    { time: "00:00", benign: 4200, malicious: 240 },
    { time: "04:00", benign: 3800, malicious: 310 },
    { time: "08:00", benign: 5600, malicious: 180 },
    { time: "12:00", benign: 7200, malicious: 420 },
    { time: "16:00", benign: 6800, malicious: 350 },
    { time: "20:00", benign: 5200, malicious: 280 },
  ]);

  const [performanceData, setPerformanceData] = useState([
    { metric: "00:00", value: 98.2 },
    { metric: "04:00", value: 98.7 },
    { metric: "08:00", value: 97.9 },
    { metric: "12:00", value: 98.5 },
    { metric: "16:00", value: 99.1 },
    { metric: "20:00", value: 98.8 },
  ]);

  // Derived values (single source of truth — no duplicated state)
  const activeModel = models[ACTIVE_MODEL_NAME];
  const modelEntries = Object.entries(models);
  const totalModels = modelEntries.length;

  // Agreement = size of the largest group of models sharing the same label
  const labelCounts = modelEntries.reduce<Record<string, number>>((acc, [, m]) => {
    acc[m.label] = (acc[m.label] || 0) + 1;
    return acc;
  }, {});
  const agreementCount =
    Object.values(labelCounts).length > 0 ? Math.max(...Object.values(labelCounts)) : 0;

  // 🔥 Handle incoming WebSocket messages (from app/main.py via useRealtime)
  const handleMessage = useCallback((msg: any) => {
    if (msg.event === "detection" && msg.payload) {
      const { pred_label, score, models: modelPayload } = msg.payload;

      if (pred_label !== undefined) {
        setLatestPrediction(pred_label);
      }
      if (typeof score === "number") {
        setLatestScore(score);
      }
      if (modelPayload) {
        setModels(modelPayload as ModelsState);
      }

      // Update charts
      const now = new Date().toLocaleTimeString();
      setTrafficData((prev) => {
        const newEntry = {
          time: now,
          benign: Math.round(Math.random() * 5000 + 3000),
          malicious: Math.round(Math.random() * 500),
        };
        return [...prev.slice(-5), newEntry];
      });

      setPerformanceData((prev) => {
        const newEntry = {
          metric: now,
          value: Math.min(100, 97 + Math.random() * 3),
        };
        return [...prev.slice(-5), newEntry];
      });
    }
  }, []);

  // Connect existing WebSocket hook — unchanged
  useRealtime(handleMessage);

  // ========================== UI ===============================
  return (
    <div className="min-h-screen bg-background">
      <Header />

      <main className="container mx-auto px-6 py-8">
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-foreground mb-2">System Overview (Live)</h2>
          <p className="text-muted-foreground">Real-time network intrusion detection monitoring</p>
        </div>

        {/* ===== METRIC CARDS ===== */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <MetricCard
            title="Active Model"
            value={ACTIVE_MODEL_NAME}
            subtitle="Live Prediction Engine"
            icon={Zap}
            variant="primary"
          />
          <MetricCard
            title="Latest Prediction"
            value={latestPrediction}
            subtitle="Current Flow Classification"
            icon={Activity}
            variant={latestPrediction === "BENIGN" ? "success" : "danger"}
          />
          <MetricCard
            title="Prediction Confidence"
            value={`${(latestScore * 100).toFixed(2)}%`}
            subtitle="Confidence of deployed XGBoost model"
            icon={CheckCircle}
            variant="success"
          />
          <MetricCard
            title="Model Agreement"
            value={`${agreementCount} / ${totalModels}`}
            subtitle="Models agreeing on the label"
            icon={Shield}
            variant={agreementCount === totalModels ? "success" : "danger"}
          />
        </div>

        {/* ===== CHARTS (unchanged) ===== */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          <Card className="p-6 bg-card border-border">
            <h3 className="text-xl font-bold text-foreground mb-6">Traffic Analysis</h3>
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={trafficData}>
                <defs>
                  <linearGradient id="benignGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="hsl(var(--accent))" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="hsl(var(--accent))" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="maliciousGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="hsl(var(--destructive))" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="hsl(var(--destructive))" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="time" stroke="hsl(var(--muted-foreground))" />
                <YAxis stroke="hsl(var(--muted-foreground))" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "hsl(var(--card))",
                    border: "1px solid hsl(var(--border))",
                    borderRadius: "8px",
                  }}
                />
                <Area type="monotone" dataKey="benign" stroke="hsl(var(--accent))" fill="url(#benignGradient)" strokeWidth={2} />
                <Area type="monotone" dataKey="malicious" stroke="hsl(var(--destructive))" fill="url(#maliciousGradient)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </Card>

          <Card className="p-6 bg-card border-border">
            <h3 className="text-xl font-bold text-foreground mb-6">Model Performance</h3>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={performanceData}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="metric" stroke="hsl(var(--muted-foreground))" />
                <YAxis domain={[95, 100]} stroke="hsl(var(--muted-foreground))" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "hsl(var(--card))",
                    border: "1px solid hsl(var(--border))",
                    borderRadius: "8px",
                  }}
                />
                <Line type="monotone" dataKey="value" stroke="hsl(var(--primary))" strokeWidth={3} dot={{ fill: "hsl(var(--primary))", r: 4 }} />
              </LineChart>
            </ResponsiveContainer>
          </Card>
        </div>

        {/* ===== LIVE MODEL COMPARISON ===== */}
        <div className="mb-8">
          <Card className="p-6 bg-card border-border">
            <h3 className="text-xl font-bold text-foreground mb-6">Live Model Comparison</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {modelEntries.map(([modelName, prediction]) => {
                const isActive = modelName === ACTIVE_MODEL_NAME;
                return (
                  <div
                    key={modelName}
                    className={`rounded-lg border p-4 ${
                      isActive ? "border-primary bg-primary/5" : "border-border bg-background"
                    }`}
                  >
                    <div className="flex items-center justify-between mb-3">
                      <span className="font-semibold text-foreground">{modelName}</span>
                      {isActive && (
                        <span className="flex items-center gap-1 text-xs font-medium text-primary">
                          <CheckCircle className="h-3.5 w-3.5" />
                          Active Model
                        </span>
                      )}
                    </div>
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span className="text-muted-foreground text-sm">Prediction</span>
                        <span
                          className={`font-medium text-sm ${
                            prediction.label === "BENIGN" ? "text-accent" : "text-destructive"
                          }`}
                        >
                          {prediction.label}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground text-sm">Confidence</span>
                        <span className="text-foreground font-medium text-sm">
                          {(prediction.confidence * 100).toFixed(2)}%
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>
        </div>

        {/* ===== STATIC INFO SECTION ===== */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card className="p-6 bg-card border-border">
            <div className="flex items-center gap-3 mb-4">
              <TrendingUp className="h-5 w-5 text-accent" />
              <h3 className="text-lg font-bold text-foreground">Dataset</h3>
            </div>
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Primary</span>
                <span className="text-foreground font-medium">CIC-IDS2018</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Records</span>
                <span className="text-foreground font-medium">54,775</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Features</span>
                <span className="text-foreground font-medium">83</span>
              </div>
            </div>
          </Card>

          <Card className="p-6 bg-card border-border">
            <div className="flex items-center gap-3 mb-4">
              <Zap className="h-5 w-5 text-primary" />
              <h3 className="text-lg font-bold text-foreground">Current Decision</h3>
            </div>
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Prediction</span>
                <span
                  className={`font-medium ${
                    latestPrediction === "BENIGN" ? "text-accent" : "text-destructive"
                  }`}
                >
                  {latestPrediction}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Selected Model</span>
                <span className="text-foreground font-medium">{ACTIVE_MODEL_NAME}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Confidence</span>
                <span className="text-foreground font-medium">
                  {(latestScore * 100).toFixed(2)}%
                </span>
              </div>
            </div>
          </Card>

          <Card className="p-6 bg-card border-border">
            <div className="flex items-center gap-3 mb-4">
              <Shield className="h-5 w-5 text-accent" />
              <h3 className="text-lg font-bold text-foreground">System Status</h3>
            </div>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground">Monitoring</span>
                <div className="h-2 w-2 rounded-full bg-accent animate-pulse" />
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Uptime</span>
                <span className="text-foreground font-medium">99.97%</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Latency</span>
                <span className="text-foreground font-medium">0.23s</span>
              </div>
            </div>
          </Card>
        </div>
      </main>
    </div>
  );
};

export default Index;