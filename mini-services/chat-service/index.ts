import { Server } from "socket.io";
import { createServer } from "http";

const PORT = 3003;

const io = new Server(PORT, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"],
  },
});

// Store offline messages
const offlineMessages: Map<string, any[]> = new Map();

console.log(`Chat service running on port ${PORT}`);

io.on("connection", (socket) => {
  console.log(`User connected: ${socket.id}`);

  // User joins with their ID
  socket.on("join", (userId: string) => {
    socket.join(userId);
    console.log(`User ${userId} joined their room`);

    // Send any offline messages
    const messages = offlineMessages.get(userId);
    if (messages && messages.length > 0) {
      messages.forEach((msg) => {
        io.to(userId).emit("message", msg);
      });
      offlineMessages.delete(userId);
      console.log(`Delivered ${messages.length} offline messages to ${userId}`);
    }
  });

  // Handle sending messages
  socket.on("send_message", (data: {
    senderId: string;
    receiverId: string;
    content: string;
    senderName: string;
  }) => {
    const message = {
      id: Date.now().toString(),
      senderId: data.senderId,
      receiverId: data.receiverId,
      content: data.content,
      senderName: data.senderName,
      timestamp: new Date().toISOString(),
      delivered: false,
    };

    // Check if receiver is online
    const receiverRoom = io.sockets.adapter.rooms.get(data.receiverId);
    
    if (receiverRoom) {
      // Receiver is online, deliver immediately
      io.to(data.receiverId).emit("message", message);
      message.delivered = true;
      console.log(`Message delivered to online user ${data.receiverId}`);
    } else {
      // Receiver is offline, store message
      const messages = offlineMessages.get(data.receiverId) || [];
      messages.push(message);
      offlineMessages.set(data.receiverId, messages);
      console.log(`Message stored for offline user ${data.receiverId}`);
    }

    // Confirm to sender
    io.to(data.senderId).emit("message_sent", message);
  });

  // Handle typing indicator
  socket.on("typing", (data: { senderId: string; receiverId: string }) => {
    io.to(data.receiverId).emit("user_typing", { userId: data.senderId });
  });

  // Handle read receipts
  socket.on("mark_read", (data: { messageIds: string[]; readerId: string }) => {
    // In a real app, update database
    console.log(`Messages marked as read by ${data.readerId}`);
  });

  // Handle local network discovery
  socket.on("discover_local", (data: { userId: string; localIp: string }) => {
    // Broadcast to all connected clients that this user is available on local network
    socket.broadcast.emit("local_user", {
      userId: data.userId,
      localIp: data.localIp,
    });
  });

  socket.on("disconnect", () => {
    console.log(`User disconnected: ${socket.id}`);
  });
});

// Health check endpoint
const healthServer = createServer((req: any, res: any) => {
  if (req.url === "/health") {
    res.writeHead(200);
    res.end(JSON.stringify({ status: "ok", connections: io.sockets.sockets.size }));
  } else {
    res.writeHead(404);
    res.end();
  }
});

healthServer.listen(3033, () => {
  console.log("Health check server running on port 3033");
});
