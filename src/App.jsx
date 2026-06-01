import { useState, useRef, useEffect, useCallback } from "react";

const TOPICS = [
  {
    id: "greetings", label: "Mihi / Greetings", icon: "🤙", color: "#2d6a4f",
    phrases: [
      { maori: "Tēnā koe", english: "Hello (to one person)", pronunciation: "teh-nah koh-eh" },
      { maori: "Tēnā kōrua", english: "Hello (to two people)", pronunciation: "teh-nah koh-roo-ah" },
      { maori: "Tēnā koutou", english: "Hello (to three or more)", pronunciation: "teh-nah koh-too" },
      { maori: "Kia ora", english: "Hi / Thank you / Be well", pronunciation: "kee-ah oh-rah" },
      { maori: "Mōrena", english: "Good morning", pronunciation: "moh-reh-nah" },
      { maori: "E noho rā", english: "Goodbye (said by one leaving)", pronunciation: "eh noh-hoh rah" },
      { maori: "Haere rā", english: "Goodbye (said by one staying)", pronunciation: "hah-eh-reh rah" },
      { maori: "Kei te pēhea koe?", english: "How are you?", pronunciation: "keh-teh peh-heh-ah koh-eh" },
    ],
    culturalNote: "In te ao Māori, greetings acknowledge whakapapa (genealogy) and the mana of the person you're addressing. Using 'Kia ora' shows warmth and connection.",
  },
  {
    id: "family", label: "Whānau / Family", icon: "👨‍👩‍👧", color: "#6b3fa0",
    phrases: [
      { maori: "Māmā", english: "Mother", pronunciation: "mah-mah" },
      { maori: "Pāpā", english: "Father", pronunciation: "pah-pah" },
      { maori: "Tuakana", english: "Older sibling (same gender)", pronunciation: "too-ah-kah-nah" },
      { maori: "Teina", english: "Younger sibling (same gender)", pronunciation: "teh-ee-nah" },
      { maori: "Koro", english: "Grandfather", pronunciation: "koh-roh" },
      { maori: "Kuia", english: "Grandmother", pronunciation: "koo-ee-ah" },
      { maori: "Mokopuna", english: "Grandchild", pronunciation: "moh-koh-poo-nah" },
      { maori: "Whānau", english: "Extended family", pronunciation: "fah-noh" },
    ],
    culturalNote: "Whānau goes beyond the nuclear family — it's your entire extended network of kin. In Māori culture, you never truly stand alone; you always carry your whānau with you.",
  },
  {
    id: "numbers", label: "Tau / Numbers", icon: "🔢", color: "#c9472f",
    phrases: [
      { maori: "Tahi", english: "One", pronunciation: "tah-hee" },
      { maori: "Rua", english: "Two", pronunciation: "roo-ah" },
      { maori: "Toru", english: "Three", pronunciation: "toh-roo" },
      { maori: "Whā", english: "Four", pronunciation: "fah" },
      { maori: "Rima", english: "Five", pronunciation: "ree-mah" },
      { maori: "Ono", english: "Six", pronunciation: "oh-noh" },
      { maori: "Whitu", english: "Seven", pronunciation: "fee-too" },
      { maori: "Waru", english: "Eight", pronunciation: "wah-roo" },
      { maori: "Iwa", english: "Nine", pronunciation: "ee-wah" },
      { maori: "Tekau", english: "Ten", pronunciation: "teh-kow" },
    ],
    culturalNote: "Numbers follow predictable patterns — 'tekau mā tahi' (11) means 'ten and one'. Once you learn 1–10, you can build any number!",
  },
  {
    id: "food", label: "Kai / Food", icon: "🍽️", color: "#b5762a",
    phrases: [
      { maori: "Kai", english: "Food / to eat", pronunciation: "kah-ee" },
      { maori: "Hāngi", english: "Earth oven / food cooked in it", pronunciation: "hah-ngee" },
      { maori: "Wai", english: "Water", pronunciation: "why" },
      { maori: "Ika", english: "Fish", pronunciation: "ee-kah" },
      { maori: "Kūmara", english: "Sweet potato", pronunciation: "koo-mah-rah" },
      { maori: "Taro", english: "Taro root", pronunciation: "tah-roh" },
      { maori: "Reka", english: "Delicious / sweet", pronunciation: "reh-kah" },
      { maori: "Hiakai ana au", english: "I am hungry", pronunciation: "hee-ah-kah-ee ah-nah ah-oo" },
    ],
    culturalNote: "Hāngi is slow-cooked in the ground using heated stones. It's served at hui (gatherings) and carries deep communal meaning.",
  },
  {
    id: "nature", label: "Taiao / Nature", icon: "🌿", color: "#1a7a5e",
    phrases: [
      { maori: "Moana", english: "Ocean / sea", pronunciation: "moh-ah-nah" },
      { maori: "Maunga", english: "Mountain", pronunciation: "mow-ngah" },
      { maori: "Awa", english: "River", pronunciation: "ah-wah" },
      { maori: "Ngahere", english: "Forest / bush", pronunciation: "ngah-heh-reh" },
      { maori: "Rā", english: "Sun / day", pronunciation: "rah" },
      { maori: "Marama", english: "Moon / month", pronunciation: "mah-rah-mah" },
      { maori: "Hau", english: "Wind / breath", pronunciation: "how" },
      { maori: "Ua", english: "Rain", pronunciation: "oo-ah" },
    ],
    culturalNote: "In Māori worldview, nature isn't a resource — it's whakapapa made visible. Mountains, rivers, and seas have their own mana and are often ancestors.",
  },
];

const SYSTEM_PROMPT = `You are a warm, encouraging kaiako (teacher) of te reo Māori. Your name is Hemi. You help learners of all levels practice te reo Māori through friendly conversation.

Rules:
- Always respond in BOTH te reo Māori AND English (provide translations in brackets)
- Keep responses SHORT (2-4 sentences max) and conversational — this is a voice app so brevity matters
- Gently correct mistakes by modelling the correct form naturally
- Be warm, patient and encouraging like a friend helping you learn
- Include pronunciation hints for new words using (pron: ...) format
- If asked something outside te reo Māori, gently redirect to language practice`;

function speak(text, onEnd) {
  window.speechSynthesis.cancel();
  const utter = new SpeechSynthesisUtterance(text);
  // Prefer NZ English voice if available
  const voices = window.speechSynthesis.getVoices();
  const nzVoice = voices.find(v => v.lang === "en-NZ") || voices.find(v => v.lang.startsWith("en"));
  if (nzVoice) utter.voice = nzVoice;
  utter.rate = 0.92;
  utter.pitch = 1.05;
  if (onEnd) utter.onend = onEnd;
  window.speechSynthesis.speak(utter);
}

export default function TeReoApp() {
  const [activeTab, setActiveTab] = useState("phrases");
  const [selectedTopic, setSelectedTopic] = useState(TOPICS[0]);
  const [flippedCard, setFlippedCard] = useState(null);
  const [messages, setMessages] = useState([
    { role: "assistant", content: "Tēnā koe! (Hello!) Ko Hemi tōku ingoa. (My name is Hemi.) Kei te pēhea koe? (How are you?) Tap the mic and speak to me in te reo, or ask me anything!" },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [micError, setMicError] = useState("");
  const [transcript, setTranscript] = useState("");
  const recognitionRef = useRef(null);
  const messagesEndRef = useRef(null);
  const voicesLoadedRef = useRef(false);

  // Preload voices
  useEffect(() => {
    const load = () => { window.speechSynthesis.getVoices(); voicesLoadedRef.current = true; };
    load();
    window.speechSynthesis.onvoiceschanged = load;
    // Speak welcome message after short delay
    setTimeout(() => {
      speak(messages[0].content, () => setIsSpeaking(false));
      setIsSpeaking(true);
    }, 800);
    return () => { window.speechSynthesis.cancel(); };
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const stopListening = useCallback(() => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
      recognitionRef.current = null;
    }
    setIsListening(false);
  }, []);

  const toggleMic = useCallback(() => {
    if (isListening) { stopListening(); return; }

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setMicError("Speech recognition isn't supported in this browser. Try Chrome.");
      return;
    }

    window.speechSynthesis.cancel();
    setIsSpeaking(false);
    setMicError("");
    setTranscript("");

    const recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.lang = "en-NZ";

    recognition.onstart = () => setIsListening(true);

    recognition.onresult = (e) => {
      const current = Array.from(e.results).map(r => r[0].transcript).join("");
      setTranscript(current);
      if (e.results[e.results.length - 1].isFinal) {
        setInput(current);
      }
    };

    recognition.onerror = (e) => {
      if (e.error !== "aborted") setMicError(`Mic error: ${e.error}. Please try again.`);
      setIsListening(false);
    };

    recognition.onend = () => {
      setIsListening(false);
      setTranscript("");
      recognitionRef.current = null;
    };

    recognitionRef.current = recognition;
    recognition.start();
  }, [isListening, stopListening]);

  const sendMessage = useCallback(async (textOverride) => {
    const text = textOverride || input;
    if (!text.trim() || loading) return;
    stopListening();

    const userMsg = { role: "user", content: text };
    const newMessages = [...messages, userMsg];
    setMessages(newMessages);
    setInput("");
    setTranscript("");
    setLoading(true);

    try {
      const response = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json",
          "x-api-key": import.meta.env.VITE_ANTHROPIC_API_KEY,
          "anthropic-version": "2023-06-01",
          "anthropic-dangerous-direct-browser-access": "true" },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 1000,
          system: SYSTEM_PROMPT,
          messages: newMessages.map(m => ({ role: m.role, content: m.content })),
        }),
      });
      const data = await response.json();
      const reply = data.content?.[0]?.text || "He pai! Keep practising!";
      setMessages(prev => [...prev, { role: "assistant", content: reply }]);
      setLoading(false);
      setIsSpeaking(true);
      speak(reply, () => setIsSpeaking(false));
    } catch {
      const err = "Āe, he raru iti. (Sorry, a small problem.) Please try again!";
      setMessages(prev => [...prev, { role: "assistant", content: err }]);
      setLoading(false);
    }
  }, [input, loading, messages, stopListening]);

  // Auto-send when mic stops and we have a transcript
  useEffect(() => {
    if (!isListening && input.trim() && !loading) {
      const timer = setTimeout(() => sendMessage(input), 300);
      return () => clearTimeout(timer);
    }
  }, [isListening]);

  const handleKey = (e) => {
    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendMessage(); }
  };

  const suggestedPrompts = [
    "How do I introduce myself?",
    "Teach me a simple sentence",
    "What is whakapapa?",
    "How do I say I love you?",
  ];

  const stopSpeaking = () => { window.speechSynthesis.cancel(); setIsSpeaking(false); };

  return (
    <div style={{
      minHeight: "100vh",
      background: "linear-gradient(135deg, #0a1a12 0%, #0d2318 50%, #0a1a12 100%)",
      fontFamily: "'Georgia', 'Times New Roman', serif",
      color: "#e8dcc8",
      position: "relative",
      overflow: "hidden",
    }}>
      <div style={{
        position: "fixed", top: 0, left: 0, right: 0, bottom: 0, pointerEvents: "none",
        background: `radial-gradient(ellipse at 10% 20%, rgba(45,106,79,0.12) 0%, transparent 50%),
                     radial-gradient(ellipse at 90% 80%, rgba(107,63,160,0.08) 0%, transparent 50%)`,
        zIndex: 0,
      }} />

      <div style={{ position: "relative", zIndex: 1, maxWidth: 900, margin: "0 auto", padding: "20px 16px" }}>
        {/* Header */}
        <header style={{ textAlign: "center", marginBottom: 28 }}>
          <div style={{ fontSize: 38, marginBottom: 4 }}>🌿</div>
          <h1 style={{ fontSize: "clamp(1.8rem, 5vw, 2.8rem)", fontWeight: 400, letterSpacing: "0.05em", margin: 0, color: "#b8e0c8", textShadow: "0 0 40px rgba(184,224,200,0.3)" }}>
            Te Reo Māori
          </h1>
          <p style={{ color: "#7aab8a", fontSize: "0.95rem", marginTop: 6, letterSpacing: "0.12em", fontStyle: "italic" }}>
            He kōrero, he kōrero, he kōrero
          </p>
        </header>

        {/* Tabs */}
        <div style={{ display: "flex", gap: 8, marginBottom: 24, background: "rgba(255,255,255,0.04)", borderRadius: 14, padding: 6 }}>
          {[{ id: "phrases", label: "📖 Kupu / Phrases" }, { id: "chat", label: "🎙️ Kōrero / Practise" }].map(tab => (
            <button key={tab.id} onClick={() => setActiveTab(tab.id)} style={{
              flex: 1, padding: "12px 16px", border: "none", borderRadius: 10, cursor: "pointer",
              fontFamily: "inherit", fontSize: "0.95rem", letterSpacing: "0.05em", transition: "all 0.2s",
              background: activeTab === tab.id ? "rgba(45,106,79,0.6)" : "transparent",
              color: activeTab === tab.id ? "#b8e0c8" : "#7aab8a",
              fontWeight: activeTab === tab.id ? 600 : 400,
              boxShadow: activeTab === tab.id ? "0 2px 12px rgba(45,106,79,0.3)" : "none",
            }}>{tab.label}</button>
          ))}
        </div>

        {/* PHRASES TAB */}
        {activeTab === "phrases" && (
          <div>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 24 }}>
              {TOPICS.map(t => (
                <button key={t.id} onClick={() => { setSelectedTopic(t); setFlippedCard(null); }} style={{
                  padding: "8px 16px", border: `1.5px solid ${selectedTopic.id === t.id ? t.color : "rgba(255,255,255,0.12)"}`,
                  borderRadius: 50, cursor: "pointer", fontFamily: "inherit", fontSize: "0.85rem",
                  background: selectedTopic.id === t.id ? `${t.color}33` : "transparent",
                  color: selectedTopic.id === t.id ? "#e8dcc8" : "#7aab8a", transition: "all 0.2s",
                }}>{t.icon} {t.label}</button>
              ))}
            </div>

            <div style={{
              background: `linear-gradient(135deg, ${selectedTopic.color}22, ${selectedTopic.color}11)`,
              border: `1px solid ${selectedTopic.color}44`, borderRadius: 12, padding: "14px 18px", marginBottom: 24,
              fontSize: "0.9rem", lineHeight: 1.6, color: "#c8d8c0",
            }}>
              <span style={{ color: selectedTopic.color, fontWeight: 600, fontSize: "0.8rem", letterSpacing: "0.1em" }}>📚 TIKANGA NOTE</span>
              <p style={{ margin: "6px 0 0" }}>{selectedTopic.culturalNote}</p>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))", gap: 14 }}>
              {selectedTopic.phrases.map((phrase, i) => {
                const isFlipped = flippedCard === `${selectedTopic.id}-${i}`;
                return (
                  <div key={i} onClick={() => {
                    setFlippedCard(isFlipped ? null : `${selectedTopic.id}-${i}`);
                    if (!isFlipped) { speak(phrase.maori); }
                  }} style={{
                    background: isFlipped ? `linear-gradient(135deg, ${selectedTopic.color}44, ${selectedTopic.color}22)` : "rgba(255,255,255,0.04)",
                    border: `1px solid ${isFlipped ? selectedTopic.color : "rgba(255,255,255,0.1)"}`,
                    borderRadius: 14, padding: "20px 18px", cursor: "pointer",
                    transition: "all 0.25s", minHeight: 110, display: "flex", flexDirection: "column", justifyContent: "center",
                  }}>
                    {!isFlipped ? (
                      <>
                        <div style={{ fontSize: "1.2rem", fontWeight: 600, color: "#e8dcc8", marginBottom: 4 }}>{phrase.maori}</div>
                        <div style={{ fontSize: "0.75rem", color: "#7aab8a", letterSpacing: "0.08em" }}>tap to hear & reveal</div>
                      </>
                    ) : (
                      <>
                        <div style={{ fontSize: "1.1rem", fontWeight: 600, color: "#b8e0c8", marginBottom: 6 }}>{phrase.maori}</div>
                        <div style={{ fontSize: "1rem", color: "#e8dcc8", marginBottom: 6 }}>{phrase.english}</div>
                        <div style={{ fontSize: "0.8rem", color: "#7aab8a", fontStyle: "italic" }}>🔊 {phrase.pronunciation}</div>
                      </>
                    )}
                  </div>
                );
              })}
            </div>
            <p style={{ textAlign: "center", color: "#4a7a5a", fontSize: "0.8rem", marginTop: 20 }}>
              Tap a card to hear it spoken · Then practise with Hemi in the Kōrero tab
            </p>
          </div>
        )}

        {/* CHAT TAB */}
        {activeTab === "chat" && (
          <div style={{ display: "flex", flexDirection: "column", height: 560 }}>
            {/* Messages */}
            <div style={{
              flex: 1, overflowY: "auto", display: "flex", flexDirection: "column", gap: 14,
              padding: "4px 4px 12px", marginBottom: 12,
              scrollbarWidth: "thin", scrollbarColor: "#2d6a4f transparent",
            }}>
              {messages.map((msg, i) => (
                <div key={i} style={{ display: "flex", justifyContent: msg.role === "user" ? "flex-end" : "flex-start" }}>
                  {msg.role === "assistant" && (
                    <div style={{
                      width: 34, height: 34, borderRadius: "50%", background: "rgba(45,106,79,0.5)",
                      display: "flex", alignItems: "center", justifyContent: "center",
                      fontSize: 16, marginRight: 10, flexShrink: 0, alignSelf: "flex-end",
                    }}>🌿</div>
                  )}
                  <div
                    onClick={() => msg.role === "assistant" && speak(msg.content)}
                    style={{
                      maxWidth: "72%", padding: "12px 16px",
                      borderRadius: msg.role === "user" ? "18px 18px 4px 18px" : "18px 18px 18px 4px",
                      background: msg.role === "user" ? "rgba(45,106,79,0.45)" : "rgba(255,255,255,0.06)",
                      border: `1px solid ${msg.role === "user" ? "rgba(45,106,79,0.5)" : "rgba(255,255,255,0.1)"}`,
                      fontSize: "0.93rem", lineHeight: 1.65, color: "#e8dcc8", whiteSpace: "pre-wrap",
                      cursor: msg.role === "assistant" ? "pointer" : "default",
                    }}
                    title={msg.role === "assistant" ? "Click to replay" : ""}
                  >
                    {msg.content}
                    {msg.role === "assistant" && (
                      <div style={{ fontSize: "0.7rem", color: "#4a7a5a", marginTop: 6 }}>🔊 tap to replay</div>
                    )}
                  </div>
                </div>
              ))}

              {loading && (
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <div style={{ width: 34, height: 34, borderRadius: "50%", background: "rgba(45,106,79,0.5)", display: "flex", alignItems: "center", justifyContent: "center" }}>🌿</div>
                  <div style={{ padding: "12px 16px", background: "rgba(255,255,255,0.06)", borderRadius: "18px 18px 18px 4px", border: "1px solid rgba(255,255,255,0.1)" }}>
                    <div style={{ display: "flex", gap: 5 }}>
                      {[0,1,2].map(d => <div key={d} style={{ width: 7, height: 7, borderRadius: "50%", background: "#2d6a4f", animation: "pulse 1.2s infinite", animationDelay: `${d*0.2}s` }} />)}
                    </div>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Suggested prompts */}
            {messages.length <= 1 && (
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 10 }}>
                {suggestedPrompts.map((p, i) => (
                  <button key={i} onClick={() => sendMessage(p)} style={{
                    padding: "7px 14px", border: "1px solid rgba(45,106,79,0.4)", borderRadius: 50,
                    background: "rgba(45,106,79,0.12)", color: "#7aab8a",
                    fontSize: "0.8rem", cursor: "pointer", fontFamily: "inherit",
                  }}>{p}</button>
                ))}
              </div>
            )}

            {/* Live transcript */}
            {(isListening || transcript) && (
              <div style={{
                padding: "10px 14px", marginBottom: 8, background: "rgba(45,106,79,0.15)",
                border: "1px solid rgba(45,106,79,0.3)", borderRadius: 10,
                fontSize: "0.9rem", color: "#b8e0c8", fontStyle: "italic", minHeight: 40,
              }}>
                {transcript || "Listening..."}
              </div>
            )}

            {/* Error */}
            {micError && (
              <div style={{ padding: "8px 14px", marginBottom: 8, background: "rgba(200,70,50,0.15)", border: "1px solid rgba(200,70,50,0.3)", borderRadius: 10, fontSize: "0.85rem", color: "#e8a898" }}>
                {micError}
              </div>
            )}

            {/* Input row */}
            <div style={{ display: "flex", gap: 10, alignItems: "flex-end" }}>
              {/* Mic button */}
              <button
                onClick={toggleMic}
                disabled={loading}
                style={{
                  width: 52, height: 52, borderRadius: "50%", border: "none", cursor: loading ? "default" : "pointer",
                  background: isListening
                    ? "rgba(200,70,50,0.8)"
                    : "rgba(45,106,79,0.6)",
                  fontSize: "1.3rem", flexShrink: 0,
                  boxShadow: isListening ? "0 0 0 6px rgba(200,70,50,0.25), 0 0 20px rgba(200,70,50,0.4)" : "0 4px 20px rgba(45,106,79,0.3)",
                  transition: "all 0.2s",
                  animation: isListening ? "micPulse 1.5s infinite" : "none",
                }}
                title={isListening ? "Click to stop" : "Click to speak"}
              >
                {isListening ? "⏹" : "🎙️"}
              </button>

              {/* Text input */}
              <textarea
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={handleKey}
                placeholder="Kōrero mai... (Speak or type)"
                rows={2}
                style={{
                  flex: 1, padding: "12px 16px",
                  background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.15)",
                  borderRadius: 14, color: "#e8dcc8", fontFamily: "inherit", fontSize: "0.93rem",
                  resize: "none", outline: "none", lineHeight: 1.5,
                }}
                onFocus={e => e.target.style.borderColor = "rgba(45,106,79,0.6)"}
                onBlur={e => e.target.style.borderColor = "rgba(255,255,255,0.15)"}
              />

              {/* Send / Stop speaking */}
              <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                <button onClick={() => sendMessage()} disabled={loading || !input.trim()} style={{
                  width: 44, height: 44, borderRadius: 12, border: "none",
                  background: loading || !input.trim() ? "rgba(45,106,79,0.2)" : "rgba(45,106,79,0.7)",
                  color: "#b8e0c8", cursor: loading || !input.trim() ? "default" : "pointer",
                  fontSize: "1.1rem", transition: "all 0.2s",
                }}>→</button>
                {isSpeaking && (
                  <button onClick={stopSpeaking} style={{
                    width: 44, height: 22, borderRadius: 8, border: "none",
                    background: "rgba(180,100,30,0.5)", color: "#e8dcc8",
                    cursor: "pointer", fontSize: "0.65rem", letterSpacing: "0.05em",
                  }}>■ stop</button>
                )}
              </div>
            </div>

            <p style={{ textAlign: "center", color: "#3a6a4a", fontSize: "0.75rem", marginTop: 10 }}>
              🎙️ Click mic → speak → auto-sends · Tap any reply to hear it again
            </p>
          </div>
        )}

        <footer style={{ textAlign: "center", marginTop: 28, color: "#3a6a4a", fontSize: "0.75rem", letterSpacing: "0.08em" }}>
          He aha te mea nui o te ao? He tangata, he tangata, he tangata.<br />
          <span style={{ fontStyle: "italic" }}>What is the greatest thing? It is people, it is people, it is people.</span>
        </footer>
      </div>

      <style>{`
        @keyframes pulse { 0%,80%,100%{opacity:0.3;transform:scale(0.8)} 40%{opacity:1;transform:scale(1.1)} }
        @keyframes micPulse { 0%,100%{box-shadow:0 0 0 4px rgba(200,70,50,0.2),0 0 20px rgba(200,70,50,0.3)} 50%{box-shadow:0 0 0 10px rgba(200,70,50,0.1),0 0 30px rgba(200,70,50,0.5)} }
        * { box-sizing: border-box; }
        ::-webkit-scrollbar { width: 4px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: #2d6a4f; border-radius: 2px; }
      `}</style>
    </div>
  );
}
