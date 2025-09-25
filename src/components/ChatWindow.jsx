import { useRef, useEffect } from "react";
import { Sun, CloudRain, Moon, Cloud, Sparkles } from "lucide-react";
import Message from "./Message";
import MessageInput from "./MessageInput";
import LoadingIndicator from "./LoadingIndicator";

function ChatWindow({
  messages,
  onSend,
  loading,
  currentChatTitle,
  theme,
  toggleTheme,
  currentTheme
}) {
  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  return (
    <div className={`flex flex-col h-full rounded-2xl ${currentTheme.background.card} ${currentTheme.border.primary} border`}>
      {/* Header with new styling */}
      <div className={`px-6 py-4 flex items-center justify-between border-b ${currentTheme.border.primary} flex-shrink-0`}>
        <div className="flex items-center space-x-3">
          <div className={`p-2 rounded-lg ${currentTheme.text.accent}`}>
            <Cloud className="w-6 h-6" />
          </div>
          <div>
            <h1 className={`font-semibold text-lg ${currentTheme.text.primary}`}>
              {currentChatTitle || "Weather Assistant"}
            </h1>
            <p className={`text-sm ${currentTheme.text.secondary} flex items-center gap-1.5`}>
              <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
              Online
            </p>
          </div>
        </div>
        
        <button
          onClick={toggleTheme}
          className={`p-2 rounded-lg transition-colors duration-200 ${currentTheme.background.hover}`}
          title={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
        >
          {theme === "light" ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5" />}
        </button>
      </div>

      {/* Message Area */}
      <div className="flex-1 overflow-y-auto p-6">
        {messages.length === 0 ? (
          <div className={`flex flex-col items-center justify-center h-full ${currentTheme.text.muted}`}>
            <CloudRain className={`w-16 h-16 mb-4 ${currentTheme.text.accent}`} />
            <h2 className={`text-xl font-semibold mb-2 ${currentTheme.text.primary}`}>Start a Conversation</h2>
            <p className="text-center max-w-sm">Ask about weather conditions, forecasts, or climate patterns anywhere in the world.</p>
          </div>
        ) : (
          <div>
            {messages.map((msg, idx) => (
              <Message key={idx} message={msg} theme={theme} currentTheme={currentTheme} />
            ))}
            {loading && <LoadingIndicator theme={theme} currentTheme={currentTheme} />}
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <MessageInput onSend={onSend} disabled={loading} theme={theme} currentTheme={currentTheme} />
    </div>
  );
}

export default ChatWindow;