"use client";

import { useEffect, useMemo, useRef, useState } from "react";

type Role = "user" | "assistant";

type Message = {
  id: string;
  role: Role;
  content: string;
  timestamp: string;
};

type WorkflowInfo = { id: string; name: string; description: string };

type ChatResponse = {
  reply: string;
  workflowId: string;
  log: Array<{ step: string; info?: any; error?: string }>;
  context: Record<string, any>;
};

export default function Chat() {
  const [workflows, setWorkflows] = useState<WorkflowInfo[]>([]);
  const [selectedWorkflow, setSelectedWorkflow] = useState<string>("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const lastResponseLog = useRef<any>(null);

  useEffect(() => {
    const load = async () => {
      const res = await fetch("/api/workflows", { cache: "no-store" });
      const data = (await res.json()) as { workflows: WorkflowInfo[] };
      setWorkflows(data.workflows);
      setSelectedWorkflow((w) => w || data.workflows[0]?.id || "");
    };
    load();
  }, []);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || !selectedWorkflow) return;

    const userMessage: Message = {
      id: crypto.randomUUID(),
      role: "user",
      content: input,
      timestamp: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: userMessage.content, workflowId: selectedWorkflow })
      });
      if (!res.ok) throw new Error(`Request failed: ${res.status}`);
      const data = (await res.json()) as ChatResponse;
      lastResponseLog.current = data;
      const assistantMessage: Message = {
        id: crypto.randomUUID(),
        role: "assistant",
        content: data.reply,
        timestamp: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, assistantMessage]);
    } catch (err: any) {
      const assistantMessage: Message = {
        id: crypto.randomUUID(),
        role: "assistant",
        content: `Error: ${err.message || String(err)}`,
        timestamp: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, assistantMessage]);
    } finally {
      setLoading(false);
    }
  };

  const onClear = () => {
    setMessages([]);
    lastResponseLog.current = null;
  };

  const workflowSelect = useMemo(() => (
    <select value={selectedWorkflow} onChange={(e) => setSelectedWorkflow(e.target.value)}>
      {workflows.map((w) => (
        <option key={w.id} value={w.id}>{w.name}</option>
      ))}
    </select>
  ), [workflows, selectedWorkflow]);

  return (
    <div className="card chat">
      <div className="row" style={{ justifyContent: "space-between" }}>
        <div className="row" style={{ gap: 8 }}>
          <strong>Workflow:</strong>
          {workflowSelect}
        </div>
        <button className="secondary" onClick={onClear}>Clear</button>
      </div>

      <div className="meta">
        {workflows.find(w => w.id === selectedWorkflow)?.description}
      </div>

      <div className="messages">
        {messages.map((m) => (
          <div key={m.id} className={`bubble ${m.role}`}>
            {m.content}
          </div>
        ))}
        {messages.length === 0 && (
          <div className="bubble assistant">Hi! Choose a workflow and say something to run it.</div>
        )}
      </div>

      <form className="row" onSubmit={onSubmit}>
        <input
          type="text"
          placeholder={loading ? "Running workflow..." : "Type your message"}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          disabled={loading}
        />
        <button type="submit" disabled={loading || !selectedWorkflow}>{loading ? "Working..." : "Send"}</button>
      </form>

      {lastResponseLog.current && (
        <div className="details">
          <details>
            <summary>Workflow execution details</summary>
            <pre>{JSON.stringify(lastResponseLog.current, null, 2)}</pre>
          </details>
        </div>
      )}
    </div>
  );
}
