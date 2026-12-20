import express from "express";

const app = express();
app.use(express.json());

app.use((req, res, next) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  if (req.method === "OPTIONS") return res.sendStatus(204);
  next();
});

app.post("/tts", async (req, res) => {
  const text = String(req.body?.text || "").trim().slice(0, 220);
  if (!text) return res.status(400).json({ error: "Text required" });

  const r = await fetch(
    `https://api.elevenlabs.io/v1/text-to-speech/${process.env.VOICE_ID}`,
    {
      method: "POST",
      headers: {
        "xi-api-key": process.env.ELEVENLABS_KEY,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        text,
        model_id: "eleven_multilingual_v2"
      })
    }
  );

  const buf = Buffer.from(await r.arrayBuffer());
  res.status(r.status).type("audio/mpeg").send(buf);
});

app.listen(process.env.PORT || 3000);
