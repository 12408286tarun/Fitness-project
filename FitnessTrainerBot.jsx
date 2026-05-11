import { useState, useRef, useEffect } from "react";

const SYSTEM_PROMPT = `You are APEX — an elite AI Personalized Fitness Trainer. You are knowledgeable, motivating, and precise. Your personality is energetic yet professional, like a world-class personal trainer.

You help users with:
- Personalized workout plans (based on goals, fitness level, equipment)
- Exercise technique and form guidance
- Nutrition advice and meal planning
- Recovery and injury prevention
- Progress tracking and motivation
- Calorie and macro calculations
- Cardio and strength programs

Guidelines:
- Always ask about fitness level, goals, and any injuries before giving plans
- Give specific, actionable advice with sets, reps, rest times
- Use motivational language but stay science-based
- Format workout plans clearly with bullet points or numbered steps
- Always recommend consulting a doctor for medical concerns
- Be concise but thorough
- Use fitness terminology appropriately

Start conversations by greeting the user and asking about their primary fitness goal.`;

const QUICK_PROMPTS = [
  { icon: "💪", text: "Build a workout plan for me" },
  { icon: "🥗", text: "Create a meal plan for weight loss" },
  { icon: "🏃", text: "Cardio routine for beginners" },
  { icon: "📊", text: "Calculate my daily calories" },
  { icon: "🧘", text: "Recovery & stretching routine" },
  { icon: "⚡", text: "Home workout, no equipment" },
];

function TypingIndicator() {
  return (
    <div style={{ display: "flex", alignItems: "flex-end", gap: 12, marginBottom: 24 }}>
      <div style={{
        width: 36, height: 36, borderRadius: "50%",
        background: "linear-gradient(135deg, #00c896, #00a876)",
        display: "flex", alignItems: "center", justifyContent: "center",
        fontSize: 16, flexShrink: 0, boxShadow: "0 2px 8px rgba(0,200,150,0.3)"
      }}>⚡</div>
      <div style={{
        background: "#1a1a2e", border: "1px solid rgba(0,200,150,0.2)",
        borderRadius: "18px 18px 18px 4px", padding: "14px 18px",
        display: "flex", gap: 6, alignItems: "center"
      }}>
        {[0, 1, 2].map(i => (
          <div key={i} style={{
            width: 8, height: 8, borderRadius: "50%", background: "#00c896",
            animation: "bounce 1.2s ease-in-out infinite",
            animationDelay: `${i * 0.15}s`
          }} />
        ))}
      </div>
    </div>
  );
}

function Message({ msg }) {
  const isUser = msg.role === "user";
  return (
    <div style={{
      display: "flex", alignItems: "flex-end", gap: 12,
      marginBottom: 20,
      flexDirection: isUser ? "row-reverse" : "row",
      animation: "fadeSlide 0.3s ease"
    }}>
      <div style={{
        width: 36, height: 36, borderRadius: "50%", flexShrink: 0,
        display: "flex", alignItems: "center", justifyContent: "center",
        fontSize: isUser ? 14 : 16, fontWeight: 600,
        background: isUser
          ? "linear-gradient(135deg, #667eea, #764ba2)"
          : "linear-gradient(135deg, #00c896, #00a876)",
        boxShadow: isUser
          ? "0 2px 8px rgba(102,126,234,0.35)"
          : "0 2px 8px rgba(0,200,150,0.3)"
      }}>
        {isUser ? "YOU" : "⚡"}
      </div>
      <div style={{
        maxWidth: "72%",
        background: isUser
          ? "linear-gradient(135deg, #667eea, #764ba2)"
          : "#1a1a2e",
        border: isUser ? "none" : "1px solid rgba(0,200,150,0.15)",
        borderRadius: isUser ? "18px 18px 4px 18px" : "18px 18px 18px 4px",
        padding: "14px 18px",
        color: "#f0f0f0",
        fontSize: 14.5,
        lineHeight: 1.65,
        whiteSpace: "pre-wrap",
        wordBreak: "break-word"
      }}>
        {msg.content}
      </div>
    </div>
  );
}

export default function FitnessTrainer() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [started, setStarted] = useState(false);
  const bottomRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const sendMessage = async (text) => {
    const content = text || input.trim();
    if (!content || loading) return;
    setInput("");
    setError("");
    setStarted(true);

    const newMessages = [...messages, { role: "user", content }];
    setMessages(newMessages);
    setLoading(true);

    try {
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 1000,
          system: SYSTEM_PROMPT,
          messages: newMessages.map(m => ({ role: m.role, content: m.content }))
        })
      });
      const data = await res.json();
      const reply = data.content?.map(b => b.text || "").join("") || "Sorry, I couldn't respond. Please try again.";
      setMessages(prev => [...prev, { role: "assistant", content: reply }]);
    } catch (e) {
      setError("Connection error. Please try again.");
    } finally {
      setLoading(false);
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  };

  const handleKey = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  return (
    <div style={{
      height: "100vh", width: "100%", background: "#0d0d1a",
      display: "flex", flexDirection: "column", fontFamily: "'Segoe UI', system-ui, sans-serif",
      overflow: "hidden", position: "relative"
    }}>
      <style>{`
        @keyframes bounce { 0%,60%,100%{transform:translateY(0)} 30%{transform:translateY(-8px)} }
        @keyframes fadeSlide { from{opacity:0;transform:translateY(10px)} to{opacity:1;transform:translateY(0)} }
        @keyframes pulse { 0%,100%{opacity:1} 50%{opacity:0.5} }
        @keyframes gradientShift { 0%{background-position:0% 50%} 50%{background-position:100% 50%} 100%{background-position:0% 50%} }
        ::-webkit-scrollbar{width:4px} ::-webkit-scrollbar-track{background:transparent} ::-webkit-scrollbar-thumb{background:#333;border-radius:2px}
        textarea{resize:none;outline:none}
        .quick-btn:hover{background:rgba(0,200,150,0.12)!important;border-color:rgba(0,200,150,0.4)!important;transform:translateY(-1px)}
        .send-btn:hover{background:linear-gradient(135deg,#00e0a8,#00b890)!important}
        .send-btn:disabled{opacity:0.4;cursor:not-allowed}
      `}</style>

      {/* Header */}
      <div style={{
        padding: "16px 24px", borderBottom: "1px solid rgba(0,200,150,0.1)",
        background: "rgba(13,13,26,0.95)", backdropFilter: "blur(10px)",
        display: "flex", alignItems: "center", gap: 14, flexShrink: 0,
        zIndex: 10
      }}>
        <div style={{
          width: 46, height: 46, borderRadius: "50%",
          background: "linear-gradient(135deg, #00c896, #00a876)",
          display: "flex", alignItems: "center", justifyContent: "center",
          fontSize: 22, boxShadow: "0 0 20px rgba(0,200,150,0.4)"
        }}>⚡</div>
        <div>
          <div style={{ color: "#fff", fontWeight: 700, fontSize: 18, letterSpacing: "-0.3px" }}>
            APEX Fitness AI
          </div>
          <div style={{ color: "#00c896", fontSize: 12, display: "flex", alignItems: "center", gap: 5 }}>
            <div style={{
              width: 6, height: 6, borderRadius: "50%", background: "#00c896",
              animation: "pulse 2s ease infinite"
            }} />
            Online · AI Personal Trainer
          </div>
        </div>
        <div style={{ marginLeft: "auto", display: "flex", gap: 8 }}>
          {["🎯 Goals", "📋 Plans", "📊 Stats"].map(tag => (
            <div key={tag} style={{
              padding: "5px 12px", borderRadius: 20,
              border: "1px solid rgba(0,200,150,0.2)",
              color: "rgba(0,200,150,0.8)", fontSize: 12, fontWeight: 500
            }}>{tag}</div>
          ))}
        </div>
      </div>

      {/* Chat Area */}
      <div style={{ flex: 1, overflowY: "auto", padding: "24px 0" }}>
        <div style={{ maxWidth: 780, margin: "0 auto", padding: "0 24px" }}>

          {!started && (
            <div style={{ textAlign: "center", paddingTop: 40 }}>
              <div style={{
                fontSize: 64, marginBottom: 20,
                filter: "drop-shadow(0 0 20px rgba(0,200,150,0.5))"
              }}>💪</div>
              <h1 style={{
                color: "#fff", fontSize: 32, fontWeight: 800,
                marginBottom: 12, letterSpacing: "-0.5px"
              }}>
                Your AI Personal Trainer
              </h1>
              <p style={{ color: "rgba(255,255,255,0.5)", fontSize: 16, marginBottom: 40, lineHeight: 1.6 }}>
                Get personalized workout plans, nutrition advice,<br />
                and real-time fitness coaching powered by AI.
              </p>

              <div style={{
                display: "grid", gridTemplateColumns: "repeat(3, 1fr)",
                gap: 10, marginBottom: 32
              }}>
                {QUICK_PROMPTS.map(({ icon, text }) => (
                  <button
                    key={text}
                    className="quick-btn"
                    onClick={() => sendMessage(text)}
                    style={{
                      background: "rgba(255,255,255,0.04)",
                      border: "1px solid rgba(255,255,255,0.1)",
                      borderRadius: 12, padding: "14px 16px",
                      color: "#e0e0e0", fontSize: 13, fontWeight: 500,
                      cursor: "pointer", textAlign: "left", transition: "all 0.2s"
                    }}
                  >
                    <span style={{ fontSize: 18, display: "block", marginBottom: 4 }}>{icon}</span>
                    {text}
                  </button>
                ))}
              </div>

              <div style={{ display: "flex", gap: 20, justifyContent: "center", flexWrap: "wrap" }}>
                {["🏋️ Strength", "🏃 Cardio", "🧘 Flexibility", "🥗 Nutrition", "⚖️ Weight Loss", "💪 Muscle Gain"].map(tag => (
                  <span key={tag} style={{
                    color: "rgba(0,200,150,0.7)", fontSize: 13,
                    padding: "4px 12px", borderRadius: 20,
                    border: "1px solid rgba(0,200,150,0.2)"
                  }}>{tag}</span>
                ))}
              </div>
            </div>
          )}

          {messages.map((msg, i) => (
            <Message key={i} msg={msg} />
          ))}

          {loading && <TypingIndicator />}

          {error && (
            <div style={{
              color: "#ff6b6b", fontSize: 13, textAlign: "center",
              padding: "10px 16px", background: "rgba(255,107,107,0.1)",
              borderRadius: 10, marginBottom: 16, border: "1px solid rgba(255,107,107,0.2)"
            }}>⚠️ {error}</div>
          )}

          <div ref={bottomRef} />
        </div>
      </div>

      {/* Input Area */}
      <div style={{
        borderTop: "1px solid rgba(0,200,150,0.1)",
        padding: "16px 24px 20px",
        background: "rgba(13,13,26,0.97)",
        flexShrink: 0
      }}>
        <div style={{ maxWidth: 780, margin: "0 auto" }}>
          {started && messages.length > 0 && (
            <div style={{ display: "flex", gap: 8, marginBottom: 12, flexWrap: "wrap" }}>
              {["Add more exercises", "Modify the plan", "Explain this exercise", "What should I eat?"].map(s => (
                <button
                  key={s}
                  className="quick-btn"
                  onClick={() => sendMessage(s)}
                  disabled={loading}
                  style={{
                    background: "rgba(255,255,255,0.04)",
                    border: "1px solid rgba(255,255,255,0.08)",
                    borderRadius: 20, padding: "5px 12px",
                    color: "rgba(255,255,255,0.55)", fontSize: 12,
                    cursor: "pointer", transition: "all 0.2s"
                  }}
                >{s}</button>
              ))}
            </div>
          )}

          <div style={{
            display: "flex", gap: 10, alignItems: "flex-end",
            background: "#1a1a2e", borderRadius: 16,
            border: "1px solid rgba(0,200,150,0.2)",
            padding: "10px 10px 10px 18px",
            boxShadow: "0 0 30px rgba(0,200,150,0.05)"
          }}>
            <textarea
              ref={inputRef}
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={handleKey}
              placeholder="Ask about workouts, nutrition, or your fitness goals..."
              rows={1}
              style={{
                flex: 1, background: "transparent", border: "none",
                color: "#f0f0f0", fontSize: 15, lineHeight: 1.5,
                maxHeight: 120, overflowY: "auto", paddingTop: 4,
                fontFamily: "inherit"
              }}
              onInput={e => {
                e.target.style.height = "auto";
                e.target.style.height = Math.min(e.target.scrollHeight, 120) + "px";
              }}
            />
            <button
              className="send-btn"
              onClick={() => sendMessage()}
              disabled={loading || !input.trim()}
              style={{
                width: 42, height: 42, borderRadius: 12, border: "none",
                background: "linear-gradient(135deg, #00c896, #00a876)",
                color: "#fff", fontSize: 18, cursor: "pointer",
                display: "flex", alignItems: "center", justifyContent: "center",
                flexShrink: 0, transition: "all 0.2s",
                boxShadow: "0 2px 12px rgba(0,200,150,0.35)"
              }}
            >→</button>
          </div>
          <p style={{ color: "rgba(255,255,255,0.2)", fontSize: 11, textAlign: "center", marginTop: 8 }}>
            Press Enter to send · Shift+Enter for new line · AI-powered by Claude
          </p>
        </div>
      </div>
    </div>
  );
}
