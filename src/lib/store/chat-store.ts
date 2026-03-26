import { create } from 'zustand';

interface Message {
  id: string;
  senderId: string;
  receiverId: string;
  content: string;
  createdAt: string;
  isRead: boolean;
  sender?: {
    id: string;
    name: string | null;
    email: string;
    avatar?: string | null;
  };
  receiver?: {
    id: string;
    name: string | null;
    email: string;
    avatar?: string | null;
  };
}

interface ChatState {
  messages: Message[];
  activeChat: string | null; // user ID of the person we're chatting with
  onlineUsers: string[];
  setMessages: (messages: Message[]) => void;
  addMessage: (message: Message) => void;
  setActiveChat: (userId: string | null) => void;
  setOnlineUsers: (users: string[]) => void;
  addOnlineUser: (userId: string) => void;
  removeOnlineUser: (userId: string) => void;
  markAsRead: (messageId: string) => void;
}

export const useChatStore = create<ChatState>((set) => ({
  messages: [],
  activeChat: null,
  onlineUsers: [],
  setMessages: (messages) => set({ messages }),
  addMessage: (message) =>
    set((state) => ({
      messages: [...state.messages, message],
    })),
  setActiveChat: (userId) => set({ activeChat: userId }),
  setOnlineUsers: (users) => set({ onlineUsers: users }),
  addOnlineUser: (userId) =>
    set((state) => ({
      onlineUsers: state.onlineUsers.includes(userId)
        ? state.onlineUsers
        : [...state.onlineUsers, userId],
    })),
  removeOnlineUser: (userId) =>
    set((state) => ({
      onlineUsers: state.onlineUsers.filter((id) => id !== userId),
    })),
  markAsRead: (messageId) =>
    set((state) => ({
      messages: state.messages.map((msg) =>
        msg.id === messageId ? { ...msg, isRead: true } : msg
      ),
    })),
}));
