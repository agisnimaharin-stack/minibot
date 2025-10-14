export default async function handler(req, res) {
  try {
    const response = await fetch("https://api.deepai.org/api/text2img", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Api-Key": process.env.DEEPAI_KEY, // masukkan key kamu ke env
      },
      body: JSON.stringify({ text: req.body.prompt }),
    });

    const data = await response.json();
    res.status(200).json(data);
  } catch (err) {
    res.status(500).json({ error: "Proxy error", message: err.message });
  }
}
