export default async function handler(req, res) {
  const body = await req.json();
  const servers = [
    "https://t2i.mcpcore.xyz/api/free/generate",
    "https://api.subnp.com/api/free/generate"
  ];

  for (const server of servers) {
    try {
      const response = await fetch(server, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...body, model: "flux" })
      });

      if (!response.ok) throw new Error(`Server ${server} tidak merespons`);

      res.setHeader("Content-Type", "text/event-stream");
      const reader = response.body.getReader();
      const decoder = new TextDecoder();

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        res.write(decoder.decode(value));
      }

      res.end();
      return; // berhenti kalau sukses
    } catch (err) {
      console.error(`❌ Gagal konek ke ${server}:`, err.message);
    }
  }

  res.status(500).json({ error: "Semua server SubNP gagal dihubungi" });
  }
  reader.read();
                                                 }
