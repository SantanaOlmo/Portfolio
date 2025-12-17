import express from "express";
import cors from "cors";
import dotenv from "dotenv";

import driveRoutes from "./routes/drive.js";
// import projectRoutes from "./routes/projects.js";
// import messageRoutes from "./routes/messages.js";

dotenv.config();
const app = express();

app.use(cors());
app.use(express.json());

app.use("/api/drive", driveRoutes);
// app.use("/api/projects", projectRoutes);
// app.use("/api/messages", messageRoutes);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Servidor en puerto ${PORT}`));
