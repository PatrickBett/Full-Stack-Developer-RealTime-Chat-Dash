import React, { useEffect, useState, useRef } from "react";

function App() {
  const [messages, setMessages] = useState([]);
  const [typingUsers, setTypingUsers] = useState(new Set());
  const [input, setInput] = useState("");
  const eventSourceRef = useRef(null);

  // Fetch initial messages
  useEffect(() => {
    fetch("http://localhost:8000/api/messages/")
      .then((res) => res.json())
      .then(setMessages)
      .catch(console.error);
  }, []);

  // Setup SSE connection
  useEffect(() => {
    const eventSource = new EventSource("http://localhost:8000/api/ws/chat/");
    eventSourceRef.current = eventSource;

    eventSource.addEventListener("message", (e) => {
      const data = JSON.parse(e.data);
      setMessages((msgs) => [...msgs, data]);
    });

    eventSource.addEventListener("typing", (e) => {
      const data = JSON.parse(e.data);
      setTypingUsers((prev) => {
        const newSet = new Set(prev);
        if (data.typing) newSet.add(data.user);
        else newSet.delete(data.user);
        return newSet;
      });
    });

    eventSource.onerror = (e) => {
      console.error("SSE error", e);
      eventSource.close();
    };

    return () => {
      eventSource.close();
    };
  }, []);

  const handleSend = (e) => {
    e.preventDefault();
    if (!input.trim()) return;
    // We simulate sending — no backend save required
    setMessages((msgs) => [
      ...msgs,
      {
        id: Date.now(),
        user: "You",
        message: input,
        timestamp: new Date().toISOString(),
      },
    ]);
    setInput("");
  };

  return (
    <div className="max-w-xl mx-auto p-4 font-sans">
      <h1 className="text-2xl font-bold mb-4">Real-Time AI Chat Dashboard</h1>

      <div
        className="border rounded p-4 h-80 overflow-y-auto mb-2"
        style={{ background: "#f9f9f9" }}
      >
        {messages.map((msg) => (
          <div key={msg.id} className="mb-1">
            <b>{msg.user}:</b> {msg.message}
          </div>
        ))}

        {typingUsers.size > 0 && (
          <div className="italic text-gray-500">
            {Array.from(typingUsers).join(", ")} typing...
          </div>
        )}
      </div>

      <form onSubmit={handleSend} className="flex space-x-2">
        <input
          type="text"
          placeholder="Type your message..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
          className="border p-2 flex-grow rounded"
        />
        <button
          type="submit"
          className="bg-blue-600 text-white px-4 rounded hover:bg-blue-700"
        >
          Send
        </button>
      </form>
    </div>
  );
}

export default App;
