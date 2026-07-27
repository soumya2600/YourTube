import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import bodyParser from "body-parser";
import mongoose from "mongoose";
import userroutes from "./routes/auth.js";
import videoroutes from "./routes/video.js";
import likeroutes from "./routes/like.js";
import watchlaterroutes from "./routes/watchlater.js";
import historyrroutes from "./routes/history.js";
import commentroutes from "./routes/comment.js";
import downloadroutes from "./routes/download.js";
import subscriptionroutes from "./routes/subscription.js";
dotenv.config();
const app = express();
import path from "path";
app.use(cors());
app.use(express.json({ limit: "30mb", extended: true }));
app.use(express.urlencoded({ limit: "30mb", extended: true }));
app.use("/uploads", express.static(path.join("uploads")));
app.get("/", (req, res) => {
  res.send("You tube backend is working");
});
app.use(bodyParser.json());
app.use("/user", userroutes);
app.use("/video", videoroutes);
app.use("/like", likeroutes);
app.use("/watch", watchlaterroutes);
app.use("/history", historyrroutes);
app.use("/comment", commentroutes);
app.use("/download", downloadroutes);
app.use("/subscription", subscriptionroutes);
import { createServer } from "http";
import { Server } from "socket.io";

const PORT = process.env.PORT || 5000;
const httpServer = createServer(app);

const io = new Server(httpServer, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  }
});

io.on("connection", (socket) => {
  console.log(`User connected: ${socket.id}`);

  // Join a watch party room
  socket.on("join-party", (roomId, userId) => {
    socket.join(roomId);
    socket.to(roomId).emit("user-connected", userId);

    socket.on("disconnect", () => {
      socket.to(roomId).emit("user-disconnected", userId);
    });
  });

  // Video Syncing
  socket.on("sync-play", (roomId, time) => {
    socket.to(roomId).emit("sync-play", time);
  });

  socket.on("sync-pause", (roomId, time) => {
    socket.to(roomId).emit("sync-pause", time);
  });

  socket.on("sync-seek", (roomId, time) => {
    socket.to(roomId).emit("sync-seek", time);
  });

  // Chat
  socket.on("send-message", (roomId, message) => {
    socket.to(roomId).emit("receive-message", message);
  });

  // WebRTC Signaling
  socket.on("webrtc-offer", (roomId, data) => {
    socket.to(roomId).emit("webrtc-offer", data);
  });

  socket.on("webrtc-answer", (roomId, data) => {
    socket.to(roomId).emit("webrtc-answer", data);
  });

  socket.on("webrtc-ice-candidate", (roomId, data) => {
    socket.to(roomId).emit("webrtc-ice-candidate", data);
  });
});

httpServer.listen(PORT, () => {
  console.log(`server running on port ${PORT}`);
});

const DBURL = process.env.DB_URL;
mongoose
  .connect(DBURL)
  .then(() => {
    console.log("Mongodb connected");
  })
  .catch((error) => {
    console.log(error);
  });
