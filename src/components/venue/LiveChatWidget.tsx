"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  MessageCircle,
  X,
  Send,
  ChevronRight,
  ChevronLeft,
  Loader2,
} from "lucide-react";

interface ChatMessage {
  id: string;
  userId: string;
  userName: string;
  userImage?: string;
  content: string;
  createdAt: Date;
}

interface LiveChatWidgetProps {
  sessionId: string;
  venueName: string;
  isOwner?: boolean;
}

export default function LiveChatWidget({
  sessionId,
  venueName,
  isOwner = false,
}: LiveChatWidgetProps) {
  const [isOpen, setIsOpen] = useState(true);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [newMessage, setNewMessage] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Mock current user (in real app, get from auth)
  const currentUser = {
    id: "user-1",
    name: "You",
    image: null,
  };

  // Fetch initial messages
  useEffect(() => {
    const fetchMessages = async () => {
      try {
        const response = await fetch(`/api/live-chat/${sessionId}`);
        if (response.ok) {
          const data = await response.json();
          setMessages(data.messages || []);
        }
      } catch (error) {
        console.error("Error fetching messages:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchMessages();
  }, [sessionId]);

  // Subscribe to real-time messages using Server-Sent Events
  useEffect(() => {
    const eventSource = new EventSource(`/api/live-chat/${sessionId}/stream`);

    eventSource.onmessage = (event) => {
      try {
        const message = JSON.parse(event.data);
        setMessages((prev) => {
          // Avoid duplicates
          if (prev.some((m) => m.id === message.id)) return prev;
          return [...prev, message];
        });
      } catch (error) {
        console.error("Error parsing message:", error);
      }
    };

    eventSource.onerror = () => {
      eventSource.close();
    };

    return () => {
      eventSource.close();
    };
  }, [sessionId]);

  // Auto-scroll to bottom on new messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Send message with optimistic update
  const sendMessage = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      if (!newMessage.trim() || isSending) return;

      const optimisticId = `temp-${Date.now()}`;
      const optimisticMessage: ChatMessage = {
        id: optimisticId,
        userId: currentUser.id,
        userName: currentUser.name,
        userImage: currentUser.image || undefined,
        content: newMessage.trim(),
        createdAt: new Date(),
      };

      // Optimistic update - immediately show message
      setMessages((prev) => [...prev, optimisticMessage]);
      setNewMessage("");
      setIsSending(true);

      try {
        const response = await fetch(`/api/live-chat/${sessionId}`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ content: newMessage.trim() }),
        });

        if (response.ok) {
          const data = await response.json();
          // Replace optimistic message with real one
          setMessages((prev) =>
            prev.map((m) =>
              m.id === optimisticId
                ? { ...m, id: data.message.id }
                : m
            )
          );
        } else {
          // Remove optimistic message on failure
          setMessages((prev) => prev.filter((m) => m.id !== optimisticId));
        }
      } catch (error) {
        console.error("Error sending message:", error);
        // Remove optimistic message on error
        setMessages((prev) => prev.filter((m) => m.id !== optimisticId));
      } finally {
        setIsSending(false);
      }
    },
    [newMessage, isSending, sessionId, currentUser]
  );

  // Format time
  const formatTime = (date: Date) => {
    return new Date(date).toLocaleTimeString("id-ID", {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <motion.div
      initial={{ x: -300, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      exit={{ x: -300, opacity: 0 }}
      className="fixed left-4 top-1/2 -translate-y-1/2 z-40"
    >
      {/* Toggle Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`absolute -right-12 top-1/2 -translate-y-1/2 p-2 bg-metallic-gold/20 backdrop-blur-sm rounded-r-lg border border-metallic-gold/30 border-l-0 ${
          isOpen ? "hidden" : "block"
        }`}
      >
        <ChevronRight className="h-5 w-5 text-metallic-gold" />
      </button>

      {/* Chat Container */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ width: 0, opacity: 0 }}
            animate={{ width: 320, opacity: 1 }}
            exit={{ width: 0, opacity: 0 }}
            className="glass-morphism rounded-2xl overflow-hidden"
          >
            {/* Header */}
            <div className="p-4 border-b border-white/10 bg-gradient-to-r from-metallic-gold/20 to-purple-600/20">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <MessageCircle className="h-5 w-5 text-metallic-gold" />
                  <div>
                    <h3 className="font-bold text-soft-white text-sm">Live Chat</h3>
                    <p className="text-xs text-gray-400">{venueName}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {/* Live indicator */}
                  <div className="flex items-center gap-1 px-2 py-0.5 bg-red-600/20 rounded-full">
                    <span className="w-1.5 h-1.5 bg-red-500 rounded-full animate-pulse" />
                    <span className="text-xs text-red-400">LIVE</span>
                  </div>
                  <button
                    onClick={() => setIsOpen(false)}
                    className="p-1 hover:bg-white/10 rounded-lg transition-colors"
                  >
                    <ChevronLeft className="h-4 w-4 text-gray-400" />
                  </button>
                </div>
              </div>
            </div>

            {/* Messages */}
            <div className="h-80 overflow-y-auto p-4 space-y-3">
              {isLoading ? (
                <div className="flex items-center justify-center h-full">
                  <Loader2 className="h-6 w-6 text-metallic-gold animate-spin" />
                </div>
              ) : messages.length === 0 ? (
                <div className="text-center text-gray-500 text-sm py-8">
                  <MessageCircle className="h-8 w-8 mx-auto mb-2 opacity-50" />
                  <p>Belum ada chat.</p>
                  <p>jadi yang pertama komentar!</p>
                </div>
              ) : (
                messages.map((message) => (
                  <motion.div
                    key={message.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={`flex gap-2 ${
                      message.userId === currentUser.id
                        ? "flex-row-reverse"
                        : ""
                    }`}
                  >
                    {/* User Avatar */}
                    <div className="w-8 h-8 rounded-full overflow-hidden bg-gray-700 flex-shrink-0">
                      {message.userImage ? (
                        <img
                          src={message.userImage}
                          alt={message.userName}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-xs text-gray-400">
                          {message.userName.charAt(0).toUpperCase()}
                        </div>
                      )}
                    </div>

                    {/* Message Bubble */}
                    <div
                      className={`max-w-[70%] ${
                        message.userId === currentUser.id
                          ? "bg-metallic-gold/20 border border-metallic-gold/30"
                          : "bg-white/5 border border-white/10"
                      } rounded-2xl px-3 py-2`}
                    >
                      {message.userId !== currentUser.id && (
                        <p className="text-xs text-metallic-gold mb-1">
                          {message.userName}
                        </p>
                      )}
                      <p className="text-sm text-soft-white">{message.content}</p>
                      <p className="text-xs text-gray-500 mt-1 text-right">
                        {formatTime(message.createdAt)}
                      </p>
                    </div>
                  </motion.div>
                ))
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Input */}
            <form onSubmit={sendMessage} className="p-3 border-t border-white/10">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  placeholder="Kirim pesan..."
                  className="flex-1 px-4 py-2 bg-white/5 border border-white/10 rounded-full text-sm text-soft-white placeholder-gray-500 focus:border-metallic-gold focus:outline-none"
                  disabled={isSending}
                />
                <button
                  type="submit"
                  disabled={!newMessage.trim() || isSending}
                  className="p-2 bg-metallic-gold text-deep-black rounded-full disabled:opacity-50 hover:bg-yellow-400 transition-colors"
                >
                  {isSending ? (
                    <Loader2 className="h-5 w-5 animate-spin" />
                  ) : (
                    <Send className="h-5 w-5" />
                  )}
                </button>
              </div>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
