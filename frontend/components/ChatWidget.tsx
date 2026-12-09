"use client";

import { useRef, useState } from "react";
import { API_URL } from "@/lib/api";

type Msg = { role: "user" | "assistant"; content: string };

const SUGGESTIONS = ["What have you built with GenAI?", "What's your tech stack?", "Tell me about your best project"];

export default function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const bottom = useRef<HTMLDivElement>(null);

  async function send(text: string) {
    const question = text.trim();
    if (!question || busy) return;
    const history: Msg[] = [...messages, { role: "user", content: question }];
    setMessages([...history, { role: "assistant", content: "" }]);
    setInput("");
    setBusy(true);
    try {
      const res = await fetch(`${API_URL}/api/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: history }),
      });
      if (!res.ok || !res.body) throw new Error(`HTTP ${res.status}`);
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let answer = "";
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        answer += decoder.decode(value, { stream: true });
        setMessages([...history, { role: "assistant", content: answer }]);
        bottom.current?.scrollIntoView({ behavior: "smooth" });
      }
    } catch {
      setMessages([...history, { role: "assistant", content: "Sorry, I couldn't reach the assistant. Please try again." }]);
    } finally {
      setBusy(false);
    }
  }

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        className="fixed bottom-6 right-6 rounded-full bg-emerald-500 px-5 py-3 font-medium text-zinc-950 shadow-lg hover:bg-emerald-400"
      >
        Ask my AI about me
      </button>
    );
  }

  return (
    <div className="fixed bottom-6 right-6 flex h-[32rem] w-[22rem] flex-col overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-900 shadow-2xl">
      <header className="flex items-center justify-between border-b border-zinc-800 px-4 py-3">
        <span className="font-semibold">Ask about my work</span>
        <button onClick={() => setOpen(false)} aria-label="Close chat" className="text-zinc-400 hover:text-zinc-100">✕</button>
      </header>
      <div className="flex-1 space-y-3 overflow-y-auto p-4 text-sm">
        {messages.length === 0 && (
          <div className="space-y-2">
            <p className="text-zinc-400">Hi! I can answer questions about my projects, skills and experience.</p>
            {SUGGESTIONS.map((s) => (
              <button key={s} onClick={() => send(s)} className="block w-full rounded-lg border border-zinc-800 px-3 py-2 text-left hover:border-emerald-500/50">
                {s}
              </button>
            ))}
          </div>
        )}
        {messages.map((m, i) => (
          <div key={i} className={m.role === "user" ? "ml-8 rounded-lg bg-emerald-500/15 p-3" : "mr-8 whitespace-pre-wrap rounded-lg bg-zinc-800 p-3"}>
            {m.content || "…"}
          </div>
        ))}
        <div ref={bottom} />
      </div>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          send(input);
        }}
        className="flex gap-2 border-t border-zinc-800 p-3"
      >
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          maxLength={2000}
          placeholder="Ask a question…"
          className="flex-1 rounded-lg bg-zinc-800 px-3 py-2 text-sm outline-none focus:ring-1 focus:ring-emerald-500"
        />
        <button disabled={busy} className="rounded-lg bg-emerald-500 px-3 text-sm font-medium text-zinc-950 disabled:opacity-50">Send</button>
      </form>
    </div>
  );
}
