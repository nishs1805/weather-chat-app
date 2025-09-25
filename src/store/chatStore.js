import { create } from 'zustand';
import { toast } from 'react-toastify';
import { generatePDF } from '../utils/generatePDF';

const generateChatTitle = (firstMessage) => {
  if (!firstMessage) return "New Chat";
  const words = firstMessage.split(" ").slice(0, 5);
  return words.join(" ") + (firstMessage.split(" ").length > 5 ? "..." : "");
};

export const useChatStore = create((set, get) => ({
  chatHistory: [],
  currentChatId: null,
  messages: [],
  loading: false,
  error: null,
  actions: {
    startNewChat: () => {
      set({ currentChatId: null, messages: [], error: null });
    },
    selectChat: (chatId) => {
      const chat = get().chatHistory.find((c) => c.id === chatId);
      if (chat) {
        set({ currentChatId: chatId, messages: chat.messages, error: null });
      }
    },
    deleteChat: (chatId) => {
      set((state) => ({
        chatHistory: state.chatHistory.filter((c) => c.id !== chatId),
        currentChatId: state.currentChatId === chatId ? null : state.currentChatId,
        messages: state.currentChatId === chatId ? [] : state.messages,
      }));
      toast.info("Chat deleted successfully.");
    },
    renameChat: (chatId, newTitle) => {
      set((state) => ({
        chatHistory: state.chatHistory.map((c) =>
          c.id === chatId ? { ...c, title: newTitle } : c
        ),
      }));
    },
    exportChat: (chatId) => {
      const chat = get().chatHistory.find((c) => c.id === chatId);
      
      // *** DEBUGGING STEP 1: Log the chat object to the console ***
      console.log("Exporting chat:", chat);

      if (chat && chat.messages) {
        try {
          generatePDF(chat, chat.title);
          toast.success("PDF downloaded successfully!");
        } catch (err) {
          // This will now catch errors from the PDF generator
          console.error("An error occurred during PDF generation:", err);
          toast.error("Failed to download PDF. See console for details.");
        }
      } else {
        // This will tell us if the chat object is invalid
        console.error("Could not find chat or chat has no messages.", chat);
        toast.error("Cannot export an empty or invalid chat.");
      }
    },

    // ... (keep the rest of the file the same)

    // ... (keep the rest of the file the same up to the sendMessage function)

    // ... (keep the rest of the file the same up to the sendMessage function)

    sendMessage: async (userMessage) => {
      let chatId = get().currentChatId;
      const userRollNumber = "17";

      // ... (new chat creation and message setup logic is the same)
      if (!chatId) {
        chatId = Date.now().toString();
        const newChat = {
          id: chatId,
          title: generateChatTitle(userMessage),
          messages: [],
          createdAt: new Date(),
        };
        set((state) => ({
          chatHistory: [newChat, ...state.chatHistory],
          currentChatId: chatId,
        }));
      }

      const newUserMsg = {
        role: "user",
        content: userMessage,
        timestamp: new Date(),
      };

      set((state) => ({
        messages: [
          ...state.messages,
          newUserMsg,
          { role: 'agent', content: '', timestamp: new Date() }
        ],
        loading: true,
        error: null,
      }));
      
      set(state => ({
        chatHistory: state.chatHistory.map(chat => 
          chat.id === chatId ? { ...chat, messages: get().messages } : chat
        )
      }));

      try {
        const response = await fetch('/api/api/agents/weatherAgent/stream', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Accept': '*/*',
            'x-mastra-dev-playground': 'true',
          },
          body: JSON.stringify({
            messages: [{ role: 'user', content: userMessage }],
            threadId: userRollNumber,
            runId: "weatherAgent",
            maxRetries: 2,
            maxSteps: 5,
            temperature: 0.5,
            topP: 1,
            runtimeContext: {},
            resourceId: "weatherAgent",
          }),
        });

        if (!response.ok || !response.body) {
          throw new Error(`API Error: ${response.status} ${response.statusText}`);
        }

        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let buffer = "";

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split("\n");
          buffer = lines.pop() || "";

          for (const line of lines) {
            // *** THIS IS THE NEW PARSING LOGIC ***
            // We only care about lines that start with 0:" which contain the message content.
            if (line.startsWith('0:')) {
              try {
                // Extract the string content from inside the quotes.
                const contentChunk = JSON.parse(line.substring(2));
                
                // Append the new chunk to the last agent message.
                set((state) => {
                  const lastMessage = state.messages[state.messages.length - 1];
                  if (lastMessage?.role === 'agent') {
                    const updatedMessages = [...state.messages];
                    updatedMessages[updatedMessages.length - 1] = {
                      ...lastMessage,
                      content: lastMessage.content + contentChunk,
                    };
                    return { messages: updatedMessages };
                  }
                  return {};
                });
              } catch (err) {
                // Ignore lines that are not valid JSON strings.
                // console.error("Failed to parse content chunk:", err);
              }
            }
            // All other lines (metadata, tool calls) are ignored.
          }
        }
      } catch (err) {
        set({ error: err.message });
        toast.error(`Error: ${err.message}`);
        set(state => ({
            messages: state.messages.slice(0, -1)
        }));
      } finally {
        set({ loading: false });
        set(state => ({
          chatHistory: state.chatHistory.map(chat => 
            chat.id === chatId ? { ...chat, messages: get().messages } : chat
          )
        }));
      }
    },
    
// ... (keep the rest of the file the same)
    
// ... (keep the rest of the file the same)
    
  },
}));

export const useChatActions = () => useChatStore((state) => state.actions);