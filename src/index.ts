import express from "express";
import "dotenv/config";
import { supabase } from "./supabase.js";

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

app.get("/", (req, res) => {
  res.json({ message: "Game Collection API is running!" });
});

app.get("/games", async (req, res) => {
  const { data, error } = await supabase
    .from("games")
    .select("*");

  if (error) {
    
    res.status(500).json({ error: "Failed to fetch games" });
    return;
  }

  res.status(200).json(data);
});

if (!process.env.VERCEL) {
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
}

export default app;