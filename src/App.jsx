import { useState } from 'react';
import { ThemeProvider, useTheme } from './contexts/ThemeContext.jsx';
import { ToastProvider } from './components/ToastProvider.jsx';
import { useChatStore, useChatActions } from './store/chatStore.js';
import ChatHistorySidebar from './components/ChatHistorySidebar.jsx';
import ChatWindow from './components/ChatWindow.jsx';
import { motion } from 'framer-motion';

function AppContent() {
  const { theme, toggleTheme, currentTheme } = useTheme();
  const [isSidebarExpanded, setIsSidebarExpanded] = useState(true);

  const { chatHistory, currentChatId, messages, loading } = useChatStore();
  const { selectChat, deleteChat, startNewChat, renameChat, exportChat, sendMessage } = useChatActions();

  const handleToggleSidebar = () => setIsSidebarExpanded(!isSidebarExpanded);
  
  const handleSelectChat = (chatId) => {
    selectChat(chatId);
  };
  
  const handleNewChat = () => {
    startNewChat();
    if (!isSidebarExpanded) {
      setIsSidebarExpanded(true);
    }
  };

  const getCurrentChatTitle = () => {
    return chatHistory.find(c => c.id === currentChatId)?.title || "New Chat";
  };

  return (
    <div className={`h-screen overflow-hidden ${currentTheme.background.primary}`}>
      <ToastProvider />
      <div className="flex h-full">
        <ChatHistorySidebar
          isExpanded={isSidebarExpanded}
          onToggle={handleToggleSidebar}
          chatHistory={chatHistory}
          currentChatId={currentChatId}
          onSelectChat={handleSelectChat}
          onDeleteChat={deleteChat}
          onNewChat={handleNewChat}
          onExportChat={exportChat}
          onRenameChat={renameChat}
          theme={theme}
          currentTheme={currentTheme}
        />

        <motion.main
          className="flex-1"
          animate={{ width: isSidebarExpanded ? 'calc(100% - 320px)' : 'calc(100% - 80px)' }}
          transition={{ duration: 0.5, ease: 'easeInOut' }}
        >
          <div className="h-full p-6">
            <ChatWindow
              messages={messages}
              onSend={sendMessage}
              loading={loading}
              currentChatTitle={getCurrentChatTitle()}
              theme={theme}
              toggleTheme={toggleTheme}
              currentTheme={currentTheme}
            />
          </div>
        </motion.main>
      </div>
    </div>
  );
}

function App() {
  return (
    <ThemeProvider>
      <AppContent />
    </ThemeProvider>
  );
}

export default App;