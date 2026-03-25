import express from "express";
import dotenv from "dotenv";
import mongoose from "mongoose";
import Auth from "./Routes/AuthRoute.js";
import cors from "cors";
import path from "path";

dotenv.config();
const app = express();
app.use(express.json());
const port = process.env.PORT || 5000;

app.use(cors());

// Serve static files from Faces directory (for face recognition)
app.use('/faces', express.static(path.join(process.cwd(), 'Faces')));

// Serve static files from uploads directory (for candidate and user photos)
app.use('/uploads', express.static(path.join(process.cwd(), 'uploads')));

app.use("/api/auth", Auth);

mongoose
  .connect(process.env.MONGO_URL)
  .then(() => console.log("Connected With DB Successfull"))
  .catch((e) => console.log("Db Connection Failed:", e.message));

app.listen(port, () => {
  console.log(`Server is Listening on PORT ${port}`);
});
