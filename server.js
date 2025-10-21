require('dotenv').config();
const express = require('express');
const multer = require('multer');
const fs = require('fs');
const path = require('path');
const axios = require('axios');
const FormData = require('form-data');
const cors = require('cors');

const upload = multer({ dest: 'uploads/' });
const app = express();
app.use(express.json());
app.use(cors());

// Simple health
app.get('/api/health', (req, res) => res.json({ ok: true }));

// Upload & forward endpoints (these are examples — replace API calls with real implementations)
app.post('/api/remove-bg-image', upload.single('file'), async (req, res) => {
  try {
    const infile = req.file.path;
    // Example: call remove.bg API (this is a placeholder)
    const removeBgKey = process.env.REMOVE_BG_API_KEY;
    if (!removeBgKey) {
      return res.status(400).json({ error: 'Missing REMOVE_BG_API_KEY in .env' });
    }
    const form = new FormData();
    form.append('image_file', fs.createReadStream(infile));
    form.append('size', 'auto');

    const r = await axios.post('https://api.remove.bg/v1.0/removebg', form, {
      headers: {
        ...form.getHeaders(),
        'X-Api-Key': removeBgKey
      },
      responseType: 'arraybuffer'
    });

    const outPath = infile + '-out.png';
    fs.writeFileSync(outPath, r.data);
    // For simplicity, return a data URL (small files). In production upload to S3 and return URL.
    const base64 = Buffer.from(r.data).toString('base64');
    const dataUrl = `data:image/png;base64,${base64}`;
    res.json({ url: dataUrl });
  } catch (err) {
    console.error(err.toString());
    res.status(500).json({ error: 'remove-bg failed', details: err.message });
  }
});

app.post('/api/enhance-image', upload.single('file'), async (req, res) => {
  try {
    // Placeholder: In production call Replicate/Real-ESRGAN or other API
    // Here we simply return the original image as a data URL (so frontend can display)
    const infile = req.file.path;
    const buffer = fs.readFileSync(infile);
    const mime = req.file.mimetype || 'image/png';
    const base64 = buffer.toString('base64');
    const dataUrl = `data:${mime};base64,${base64}`;
    res.json({ url: dataUrl });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'enhance-image failed' });
  }
});

app.post('/api/enhance-video', upload.single('file'), async (req, res) => {
  try {
    // Placeholder: return error telling user to enable video API
    return res.status(501).json({ error: 'Video enhancement not implemented in this starter. Use Replicate or a worker.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'enhance-video failed' });
  }
});

app.post('/api/generate-subtitles', upload.single('file'), async (req, res) => {
  try {
    // Placeholder transcription flow using AssemblyAI or Whisper:
    const assemblyKey = process.env.ASSEMBLYAI_API_KEY;
    if (!assemblyKey) {
      return res.status(400).json({ error: 'Missing ASSEMBLYAI_API_KEY in .env' });
    }
    // In production: upload file to AssemblyAI, poll for transcription, then return srt/vtt and styledHtml.
    // This starter returns a dummy subtitle for demo purposes.
    const srt = `1
00:00:00,000 --> 00:00:02,000
Hello from AI Tools Studio

2
00:00:02,000 --> 00:00:04,000
Replace this with real transcription (AssemblyAI / Whisper)`;
    const vtt = `WEBVTT

00:00:00.000 --> 00:00:02.000
Hello from AI Tools Studio

00:00:02.000 --> 00:00:04.000
Replace this with real transcription (AssemblyAI / Whisper)`;
    const styledHtml = '<div style="font-family: sans-serif;"><div class="subtitle cinematic">Hello from AI Tools Studio</div></div>';
    res.json({ srt, vtt, styledHtml });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'generate-subtitles failed' });
  }
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log('Server listening on', PORT));
