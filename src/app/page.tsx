"use client";
import React, { useMemo, useState } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  ReferenceDot,
} from "recharts";

export default function LoadBalanceSimulator() {
  // Parameters for f(n) = a*n^2 + b*n + c
  const [a, setA] = useState(0.1);
  const [b, setB] = useState(-2);
  const [c, setC] = useState(20);
  const [maxN, setMaxN] = useState(30);

  // Simulation parameters
  const [eta, setEta] = useState(0.3);
  const [steps, setSteps] = useState(20);
  const [n0, setN0] = useState(0);

  // Data for f(n)
  const data = useMemo(() => {
    const arr = [];
    const samples = 200;
    for (let i = 0; i <= samples; i++) {
      const n = (i / samples) * maxN;
      const delay = a * n * n + b * n + c;
      arr.push({
        n: Number(n.toFixed(3)),
        delay: Number(delay.toFixed(4)),
      });
    }
    return arr;
  }, [a, b, c, maxN]);

  // Analytical optimum (n* = -b / 2a)
  const nOpt = useMemo(() => (Math.abs(a) < 1e-9 ? null : -b / (2 * a)), [a, b]);
  const dOpt = useMemo(
    () => (nOpt === null ? null : a * nOpt * nOpt + b * nOpt + c),
    [nOpt, a, b, c]
  );

  // Gradient Descent–like adaptive simulation
  const simulateAdjustment = (steps = 20, eta = 0.3, n0 = 0) => {
    let n = n0;
    const result = [];
    for (let i = 0; i < steps; i++) {
      const derivative = 2 * a * n + b; // f'(n)
      const delay = a * n * n + b * n + c;
      result.push({
        step: i,
        n: Number(n.toFixed(3)),
        delay: Number(delay.toFixed(3)),
      });
      n = n - eta * derivative; // Gradient step
    }
    return result;
  };

  const simData = useMemo(() => simulateAdjustment(steps, eta, n0), [
    steps,
    eta,
    n0,
    a,
    b,
    c,
  ]);

  return (
    <div className="min-h-screen bg-slate-50 p-6">
      <div className="max-w-5xl mx-auto bg-white shadow-lg rounded-2xl p-6">
        <h1 className="text-2xl font-semibold mb-2">
          Network Load Balancing Simulator (Advanced)
        </h1>
        <p className="text-sm text-slate-600 mb-6">
          مدل تأخیر شبکه را با تابع درجه دو تعریف کنید و سپس رفتار سیستم را
          هنگام تنظیم خودکار بار شبکه (با الگوریتمی شبیه گرادیان نزولی) مشاهده
          کنید.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Controls */}
          <div className="space-y-4">
            {[
              { label: "a (quadratic)", val: a, min: -1, max: 1, step: 0.01, set: setA },
              { label: "b (linear)", val: b, min: -10, max: 10, step: 0.1, set: setB },
              { label: "c (base delay)", val: c, min: 0, max: 100, step: 0.5, set: setC },
              {
                label: "Max users (plot range)",
                val: maxN,
                min: 5,
                max: 200,
                step: 1,
                set: setMaxN,
              },
            ].map((item) => (
              <label key={item.label} className="block">
                <div className="flex justify-between items-baseline">
                  <span className="text-sm font-medium">{item.label}</span>
                  <span className="text-xs text-slate-500">{item.val}</span>
                </div>
                <input
                  type="range"
                  min={item.min}
                  max={item.max}
                  step={item.step}
                  value={item.val}
                  onChange={(e) => item.set(Number(e.target.value))}
                  className="w-full mt-2"
                />
              </label>
            ))}

            <hr className="my-4" />
            <p className="font-medium text-slate-700 mb-2">
              Adaptive Simulation Parameters
            </p>

            <label className="block">
              <span className="text-sm font-medium">η (learning rate)</span>
              <input
                type="range"
                min={0.05}
                max={1}
                step={0.05}
                value={eta}
                onChange={(e) => setEta(Number(e.target.value))}
                className="w-full mt-2"
              />
              <span className="text-xs text-slate-500">{eta}</span>
            </label>

            <label className="block">
              <span className="text-sm font-medium">Steps</span>
              <input
                type="range"
                min={5}
                max={100}
                step={1}
                value={steps}
                onChange={(e) => setSteps(Number(e.target.value))}
                className="w-full mt-2"
              />
              <span className="text-xs text-slate-500">{steps}</span>
            </label>

            <label className="block">
              <span className="text-sm font-medium">Initial load (n₀)</span>
              <input
                type="range"
                min={0}
                max={maxN}
                step={0.5}
                value={n0}
                onChange={(e) => setN0(Number(e.target.value))}
                className="w-full mt-2"
              />
              <span className="text-xs text-slate-500">{n0}</span>
            </label>

            <div className="mt-3 text-sm text-slate-700">
              {nOpt !== null ? (
                <p>
                  <strong>Analytical optimum:</strong> n* = {nOpt.toFixed(3)}, delay ={" "}
                  {dOpt.toFixed(3)}
                </p>
              ) : (
                <p>Quadratic coefficient (a) = 0 → No parabola.</p>
              )}
            </div>
          </div>

          {/* Charts */}
          <div className="space-y-8">
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={data}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="n" type="number" domain={[0, maxN]} />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Line
                    type="monotone"
                    dataKey="delay"
                    strokeWidth={2}
                    dot={false}
                    name="Delay vs n"
                  />
                  {nOpt && nOpt >= 0 && nOpt <= maxN && (
                    <ReferenceDot
                      x={nOpt}
                      y={dOpt}
                      r={5}
                      stroke="red"
                      label={{ value: `n*=${nOpt.toFixed(2)}`, position: "top" }}
                    />
                  )}
                </LineChart>
              </ResponsiveContainer>
            </div>

            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={simData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="step" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Line
                    type="monotone"
                    dataKey="n"
                    stroke="#2563eb"
                    strokeWidth={2}
                    name="Active Users (n)"
                  />
                  <Line
                    type="monotone"
                    dataKey="delay"
                    stroke="#ef4444"
                    strokeWidth={2}
                    name="Delay (ms)"
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        
      </div>
    </div>
  );
}
