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
  const { platform } = req.query;

  let query = supabase.from("games").select("*");

  if (typeof platform === "string") {
    query = query.eq("platform", platform);
  }

  const { data, error } = await query;

  if (error) {
    res.status(500).json({ error: "Failed to fetch games" });
    return;
  }

  res.status(200).json(data);
});

app.get("/games/:id", async (req, res) => {
  const id = Number(req.params.id);

  if (!Number.isSafeInteger(id) || id <= 0) {
    res.status(400).json({ error: "Invalid game ID" });
    return;
  }

  const { data, error } = await supabase
    .from("games")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (error) {
    res.status(500).json({ error: "Failed to fetch game" });
    return;
  }

  if (!data) {
    res.status(404).json({ error: "Game not found" });
    return;
  }

  res.status(200).json(data);
});

app.post("/games", async (req, res) => {
  const { title, platform, completed = false } = req.body ?? {};

  if (
    typeof title !== "string" ||
    !title.trim() ||
    typeof platform !== "string" ||
    !platform.trim() ||
    typeof completed !== "boolean"
  ) {
    res.status(400).json({ error: "Invalid game data" });
    return;
  }

  const { data, error } = await supabase
    .from("games")
    .insert({ title, platform, completed })
    .select()
    .single();

  if (error) {
    res.status(500).json({ error: "Failed to create game" });
    return;
  }

  res.status(201).json(data);
});

app.put("/games/:id", async (req, res) => {
  const id = Number(req.params.id);
  const { title, platform, completed } = req.body ?? {};

  if (!Number.isSafeInteger(id) || id <= 0) {
    res.status(400).json({ error: "Invalid game ID" });
    return;
  }

  if (
    typeof title !== "string" ||
    !title.trim() ||
    typeof platform !== "string" ||
    !platform.trim() ||
    typeof completed !== "boolean"
  ) {
    res.status(400).json({ error: "Invalid game data" });
    return;
  }

  const { data, error } = await supabase
    .from("games")
    .update({ title, platform, completed })
    .eq("id", id)
    .select()
    .maybeSingle();

  if (error) {
    res.status(500).json({ error: "Failed to update game" });
    return;
  }

  if (!data) {
    res.status(404).json({ error: "Game not found" });
    return;
  }

  res.status(200).json(data);
});

app.delete("/games/:id", async (req, res) => {
  const id = Number(req.params.id);

  if (!Number.isSafeInteger(id) || id <= 0) {
    res.status(400).json({ error: "Invalid game ID" });
    return;
  }

  const { data, error } = await supabase
    .from("games")
    .delete()
    .eq("id", id)
    .select()
    .maybeSingle();

  if (error) {
    res.status(500).json({ error: "Failed to delete game" });
    return;
  }

  if (!data) {
    res.status(404).json({ error: "Game not found" });
    return;
  }

  res.status(200).json({ message: "Game deleted successfully" });
});

if (!process.env.VERCEL) {
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
}

export default app;