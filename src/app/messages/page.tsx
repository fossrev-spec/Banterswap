"use client";

import { useEffect, useState, useRef, useCallback } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { useAuthStore } from "@/lib/store/auth-store";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { useToast } from "@/hooks/use-toast";
import {
  MessageCircle,
  Send,
  Loader2,
  User,
  Wifi,
  WifiOff,
  Search,
  ArrowLeft,
} from "lucide-react";
import { io, Socket } from "socket.io-client";

interface Message {
  id: string;
  senderId: string;
  receiverId: string;
  content: string;
  senderName?: string;
  timestamp: string;
  delivered: boolean;
  isRead?: boolean;
}

interface Conversation {
  userId: string;
  userName: string | null;
  userEmail: string;
  userAvatar: string | null;
  lastMessage: string;
  timestamp: string;
  unread: number;
}

export default function MessagesPage() {
  const router = useRouter();
  const { toast } = useToast();
  const { user, isAuthenticated } = useAuthStore();
  const [isLoading, setIsLoading] = useState(true);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [selectedConversation, setSelectedConversation] = useState<Conversation | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState("");
  const [isConnected, setIsConnected] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const socketRef = useRef<Socket | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (!isAuthenticated) {
      router.push("/login");
      return;
    }

    fetchConversations();
    initSocket();

    return () => {
      if (socketRef.current) {
        socketRef.current.disconnect();
      }
    };
  }, [isAuthenticated, router]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const initSocket = () => {
    socketRef.current = io("/?XTransformPort=3003", {
      transports: ["websocket"],
    });

    socketRef.current.on("connect", () => {
      console.log("Connected to chat server");
      setIsConnected(true);
      if (user?.id) {
        socketRef.current?.emit("join", user.id);
      }
    });

    socketRef.current.on("disconnect", () => {
      console.log("Disconnected from chat server");
      setIsConnected(false);
    });

    socketRef.current.on("message", (message: Message) => {
      setMessages((prev) => [...prev, message]);
      
      // Show notification if not in current conversation
      if (selectedConversation?.userId !== message.senderId) {
        toast({
          title: "New Message",
          description: `${message.senderName || "Someone"}: ${message.content.slice(0, 50)}...`,
        });
      }
    });

    socketRef.current.on("message_sent", (message: Message) => {
      setMessages((prev) =>
        prev.map((m) =>
          m.id === message.id ? { ...m, delivered: message.delivered } : m
        )
      );
    });

    socketRef.current.on("user_typing", ({ userId }: { userId: string }) => {
      if (selectedConversation?.userId === userId) {
        setIsTyping(true);
        if (typingTimeoutRef.current) {
          clearTimeout(typingTimeoutRef.current);
        }
        typingTimeoutRef.current = setTimeout(() => {
          setIsTyping(false);
        }, 3000);
      }
    });

    socketRef.current.on("local_user", (data: { userId: string; localIp: string }) => {
      console.log("Local user discovered:", data);
    });
  };

  const fetchConversations = async () => {
    try {
      const response = await fetch("/api/messages/conversations");
      if (response.ok) {
        setConversations(await response.json());
      }
    } catch (error) {
      console.error("Error fetching conversations:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchMessages = async (userId: string) => {
    try {
      const response = await fetch(`/api/messages?userId=${userId}`);
      if (response.ok) {
        setMessages(await response.json());
      }
    } catch (error) {
      console.error("Error fetching messages:", error);
    }
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const handleSelectConversation = (conversation: Conversation) => {
    setSelectedConversation(conversation);
    setMessages([]);
    fetchMessages(conversation.userId);
  };

  const handleSendMessage = () => {
    if (!newMessage.trim() || !selectedConversation || !user) return;

    const message: Message = {
      id: Date.now().toString(),
      senderId: user.id,
      receiverId: selectedConversation.userId,
      content: newMessage.trim(),
      senderName: user.name || undefined,
      timestamp: new Date().toISOString(),
      delivered: false,
    };

    setMessages((prev) => [...prev, message]);
    setNewMessage("");

    socketRef.current?.emit("send_message", {
      senderId: user.id,
      receiverId: selectedConversation.userId,
      content: message.content,
      senderName: user.name,
    });
  };

  const handleTyping = () => {
    if (socketRef.current && user && selectedConversation) {
      socketRef.current.emit("typing", {
        senderId: user.id,
        receiverId: selectedConversation.userId,
      });
    }
  };

  const filteredConversations = conversations.filter(
    (c) =>
      c.userName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.userEmail.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (isLoading) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-1 flex items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 bg-muted/30">
        <div className="container mx-auto px-4 py-8 h-[calc(100vh-180px)]">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-full">
            {/* Conversations List */}
            <Card className={`lg:col-span-1 ${selectedConversation ? "hidden lg:block" : ""}`}>
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center gap-2">
                    <MessageCircle className="h-5 w-5" />
                    Messages
                  </CardTitle>
                  <div className="flex items-center gap-2">
                    {isConnected ? (
                      <Badge className="bg-accent text-accent-foreground">
                        <Wifi className="h-3 w-3 mr-1" />
                        Connected
                      </Badge>
                    ) : (
                      <Badge variant="destructive">
                        <WifiOff className="h-3 w-3 mr-1" />
                        Offline
                      </Badge>
                    )}
                  </div>
                </div>
                <div className="relative mt-2">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search conversations..."
                    className="pl-10"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>
              </CardHeader>
              <CardContent className="p-0">
                <ScrollArea className="h-[calc(100vh-360px)]">
                  {filteredConversations.length === 0 ? (
                    <div className="text-center py-8 text-muted-foreground">
                      No conversations yet
                    </div>
                  ) : (
                    filteredConversations.map((conversation) => (
                      <div
                        key={conversation.userId}
                        className={`flex items-center gap-3 p-4 cursor-pointer hover:bg-muted transition-colors ${
                          selectedConversation?.userId === conversation.userId
                            ? "bg-muted"
                            : ""
                        }`}
                        onClick={() => handleSelectConversation(conversation)}
                      >
                        <Avatar>
                          <AvatarImage src={conversation.userAvatar || undefined} />
                          <AvatarFallback className="bg-primary text-primary-foreground">
                            {conversation.userName?.charAt(0).toUpperCase() || "U"}
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between">
                            <p className="font-medium truncate">
                              {conversation.userName || "User"}
                            </p>
                            <span className="text-xs text-muted-foreground">
                              {new Date(conversation.timestamp).toLocaleDateString()}
                            </span>
                          </div>
                          <p className="text-sm text-muted-foreground truncate">
                            {conversation.lastMessage}
                          </p>
                        </div>
                        {conversation.unread > 0 && (
                          <Badge className="bg-primary text-primary-foreground">
                            {conversation.unread}
                          </Badge>
                        )}
                      </div>
                    ))
                  )}
                </ScrollArea>
              </CardContent>
            </Card>

            {/* Chat Area */}
            <Card className={`lg:col-span-2 flex flex-col ${!selectedConversation ? "hidden lg:flex" : ""}`}>
              {selectedConversation ? (
                <>
                  {/* Chat Header */}
                  <CardHeader className="pb-3 border-b">
                    <div className="flex items-center gap-3">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="lg:hidden"
                        onClick={() => setSelectedConversation(null)}
                      >
                        <ArrowLeft className="h-5 w-5" />
                      </Button>
                      <Avatar>
                        <AvatarImage src={selectedConversation.userAvatar || undefined} />
                        <AvatarFallback className="bg-primary text-primary-foreground">
                          {selectedConversation.userName?.charAt(0).toUpperCase() || "U"}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="font-medium">
                          {selectedConversation.userName || "User"}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          {selectedConversation.userEmail}
                        </p>
                      </div>
                    </div>
                  </CardHeader>

                  {/* Messages */}
                  <CardContent className="flex-1 overflow-hidden p-0">
                    <ScrollArea className="h-[calc(100vh-360px)] p-4">
                      {messages.length === 0 ? (
                        <div className="text-center py-8 text-muted-foreground">
                          No messages yet. Start the conversation!
                        </div>
                      ) : (
                        <div className="space-y-4">
                          {messages.map((message) => (
                            <div
                              key={message.id}
                              className={`flex ${
                                message.senderId === user?.id
                                  ? "justify-end"
                                  : "justify-start"
                              }`}
                            >
                              <div
                                className={`max-w-[70%] rounded-lg p-3 ${
                                  message.senderId === user?.id
                                    ? "bg-primary text-primary-foreground"
                                    : "bg-muted"
                                }`}
                              >
                                <p>{message.content}</p>
                                <p className="text-xs opacity-70 mt-1">
                                  {new Date(message.timestamp).toLocaleTimeString()}
                                  {message.senderId === user?.id && (
                                    <span className="ml-2">
                                      {message.delivered ? "✓✓" : "✓"}
                                    </span>
                                  )}
                                </p>
                              </div>
                            </div>
                          ))}
                          {isTyping && (
                            <div className="flex justify-start">
                              <div className="bg-muted rounded-lg p-3">
                                <div className="flex gap-1">
                                  <span className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce" />
                                  <span className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce" style={{ animationDelay: "0.1s" }} />
                                  <span className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce" style={{ animationDelay: "0.2s" }} />
                                </div>
                              </div>
                            </div>
                          )}
                          <div ref={messagesEndRef} />
                        </div>
                      )}
                    </ScrollArea>
                  </CardContent>

                  {/* Message Input */}
                  <div className="p-4 border-t">
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        handleSendMessage();
                      }}
                      className="flex gap-2"
                    >
                      <Input
                        placeholder="Type a message..."
                        value={newMessage}
                        onChange={(e) => {
                          setNewMessage(e.target.value);
                          handleTyping();
                        }}
                        className="flex-1"
                      />
                      <Button
                        type="submit"
                        className="bg-primary hover:bg-primary/90"
                        disabled={!newMessage.trim() || !isConnected}
                      >
                        <Send className="h-4 w-4" />
                      </Button>
                    </form>
                    {!isConnected && (
                      <p className="text-xs text-muted-foreground mt-2 text-center">
                        Messages will be delivered when connection is restored
                      </p>
                    )}
                  </div>
                </>
              ) : (
                <div className="flex-1 flex items-center justify-center">
                  <div className="text-center">
                    <MessageCircle className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
                    <p className="text-muted-foreground">
                      Select a conversation to start messaging
                    </p>
                  </div>
                </div>
              )}
            </Card>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
