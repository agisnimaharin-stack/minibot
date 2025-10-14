// File: api/generate.js

export default async function handler(req, res) {
  try {
    const body = await req.json();
    const response = await fetch('https://t2i.mcpcore.xyz/api/free/generate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    });
    const data = await response.json();
    res.status(200).json(data);
  } catch (error) {
    res.status(500).json({ error: 'Gagal menghubungi API SubNP', detail: error.message });
  }
      }
