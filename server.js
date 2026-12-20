import express from "express";

const app = express();
app.use(express.json({ limit: "64kb" }));

app.use((req, res, next) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, GET, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  if (req.method === "OPTIONS") return res.sendStatus(204);
  next();
});

app.get("/", (_req, res) => {
  res.status(200).send("JARVIS TTS proxy online");
});

app.post("/tts", async (req, res) => {
  const apiKey = process.env.ELEVENLABS_KEY;
  const voiceId = process.env.VOICE_ID || "WnFIhLMD7HtSxjuKKrfY";
  const text = String(req.body?.text || "").trim().slice(0, 220);

  if (!apiKey) {
    return res.status(500).json({ error: "ELEVENLABS_KEY missing" });
  }
  if (!text) {
    return res.status(400).json({ error: "Text required" });
  }

  try {
    const r = await fetch(
      `https://api.elevenlabs.io/v1/text-to-speech/${voiceId}`,
      {
        method: "POST",
        headers: {
          "xi-api-key": apiKey,
          "Content-Type": "application/json",
          Accept: "audio/mpeg"
        },
        body: JSON.stringify({
          text,
          model_id: "eleven_multilingual_v2"
        })
      }
    );

    if (!r.ok) {
      const errText = await r.text();
      return res.status(r.status).json({ error: "ElevenLabs error", status: r.status, detail: errText });
    }

    const buf = Buffer.from(await r.arrayBuffer());
    res.status(200).type("audio/mpeg").send(buf);
  } catch (err) {
    res.status(500).json({ error: "TTS proxy failed", detail: String(err) });
  }
});

const port = process.env.PORT || 3000;
app.listen(port, () => console.log(`Listening on ${port}`));
