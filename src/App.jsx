import React, { useState, useEffect, useRef } from "react";
import {
  Shield,
  Lock,
  Eye,
  EyeOff,
  Server,
  Activity,
  Wifi,
  WifiOff,
  AlertCircle,
  CheckCircle,
} from "lucide-react";

export default function App() {
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [strength, setStrength] = useState({ text: "", score: 0 });
  const [hash, setHash] = useState("");
  const [logs, setLogs] = useState([]);
  const [wsStatus, setWsStatus] = useState("connecting");
  const wsRef = useRef(null);

  /* =========================
     WebSocket Connection
     ========================= */
  useEffect(() => {
    const ws = new WebSocket("wss://ws.ifelse.io");
    wsRef.current = ws;

    ws.onopen = () => {
      setWsStatus("connected");
      addLog("WebSocket connected");
    };

    ws.onmessage = () => addLog("Server acknowledged message");

    ws.onerror = () => {
      setWsStatus("error");
      addLog("WebSocket error");
    };

    ws.onclose = () => {
      setWsStatus("disconnected");
      addLog("WebSocket disconnected");
    };

    return () => ws.close();
  }, []);

  const addLog = (msg) =>
    setLogs((prev) => [
      `[${new Date().toLocaleTimeString()}] ${msg}`,
      ...prev.slice(0, 6),
    ]);

  /* =========================
     Password Strength Logic
     ========================= */
  const calcStrength = (pwd) => {
    let score = 0;
    if (pwd.length >= 8) score += 20;
    if (/[A-Z]/.test(pwd)) score += 20;
    if (/[a-z]/.test(pwd)) score += 20;
    if (/[0-9]/.test(pwd)) score += 20;
    if (/[^A-Za-z0-9]/.test(pwd)) score += 20;

    const text =
      score < 40 ? "Weak" : score < 70 ? "Medium" : "Strong";

    setStrength({ score, text });

    wsRef.current?.send(text);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-8">
      <div className="max-w-5xl mx-auto space-y-8">

        {/* Header */}
        <div className="text-center">
          <Shield className="mx-auto w-14 h-14 text-indigo-600" />
          <h1 className="text-4xl font-bold mt-2">
            Password Security System
          </h1>
          <p className="text-gray-600">
            Real-time password strength analysis with WebSocket
          </p>
        </div>

        {/* Password Strength Meter */}
        <div className="bg-white rounded-xl shadow-lg p-6">
          <h2 className="text-xl font-bold flex items-center gap-2">
            <Lock className="text-indigo-600" />
            Password Strength Meter
          </h2>

          <div className="relative mt-4">
            <input
              type={show ? "text" : "password"}
              className="w-full border rounded-lg px-4 py-3 pr-12"
              placeholder="Enter your password..."
              onChange={(e) => {
                setPassword(e.target.value);
                calcStrength(e.target.value);
              }}
            />
            <button
              className="absolute right-3 top-3 text-gray-500"
              onClick={() => setShow(!show)}
            >
              {show ? <EyeOff /> : <Eye />}
            </button>
          </div>

          <p className="mt-3 font-semibold">
            Strength:{" "}
            <span
              className={
                strength.text === "Strong"
                  ? "text-green-600"
                  : strength.text === "Medium"
                  ? "text-yellow-600"
                  : "text-red-600"
              }
            >
              {strength.text} ({strength.score}%)
            </span>
          </p>

          <button
            onClick={() => setHash(btoa(password).substring(0, 40))}
            className="mt-4 bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2 rounded-lg flex gap-2"
          >
            <Server /> Generate Simulated Hash
          </button>

          {hash && (
            <div className="mt-4 bg-gray-900 text-green-400 p-3 rounded font-mono break-all">
              {hash}
            </div>
          )}
        </div>

        {/* WebSocket Status */}
        <div className="bg-white rounded-xl shadow-lg p-6">
          <h3 className="font-bold flex items-center gap-2">
            <Activity className="text-indigo-600" />
            WebSocket Status
          </h3>

          <p className="mt-2 flex items-center gap-2">
            {wsStatus === "connected" ? (
              <Wifi className="text-green-600" />
            ) : (
              <WifiOff />
            )}
            {wsStatus}
          </p>

          <div className="mt-3 bg-gray-100 p-3 rounded text-sm space-y-1">
            {logs.map((l, i) => (
              <div key={i}>{l}</div>
            ))}
          </div>
        </div>

        {/* Security Best Practices */}
        <div className="bg-white rounded-xl shadow-lg p-6">
          <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
            <Shield className="w-5 h-5 text-green-600" />
            Security Best Practices
          </h3>

          <ul className="space-y-2 text-sm text-gray-700">
            {[
              "Use 12–16+ characters minimum",
              "Mix uppercase, lowercase, numbers & symbols",
              "Avoid dictionary words and patterns",
              "Use unique passwords per account",
              "Enable two-factor authentication",
              "Consider using a password manager",
            ].map((item, i) => (
              <li key={i} className="flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-green-500" />
                {item}
              </li>
            ))}
          </ul>
        </div>

        {/* Why Server-Side Hashing */}
        <div className="bg-gradient-to-br from-indigo-50 to-purple-50 border-2 border-indigo-200 p-6 rounded-xl">
          <h3 className="text-lg font-bold text-indigo-900 mb-4 flex items-center gap-2">
            <Lock className="w-5 h-5" />
            Why Server-Side Hashing?
          </h3>

          <ul className="list-disc pl-6 space-y-2 text-sm text-indigo-800">
            <li>Client-side code is visible to attackers</li>
            <li>Requires cryptographic salt & iterations</li>
            <li>Server controls the hashing algorithm</li>
            <li>Prevents password exposure in transit</li>
            <li>Protects against rainbow table attacks</li>
          </ul>
        </div>

        {/* Warning */}
        <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4 rounded">
          <AlertCircle className="inline mr-2 text-yellow-600" />
          <strong>Educational only:</strong> hashing must be done server-side
          using bcrypt / Argon2.
        </div>

      </div>
    </div>
  );
}
