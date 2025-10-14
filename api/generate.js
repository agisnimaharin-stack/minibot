const apiBase = "https://subnp.com/api/free";
const resultBox = document.getElementById("result");
const statsBox = document.getElementById("stats");

// === Fungsi utama generate gambar ===
async function generateImage() {
  const prompt = document.getElementById("prompt").value.trim();
  const model = document.getElementById("modelSelect").value;

  resultBox.innerHTML = "⚙️ Sedang membuat gambar...";
  
  try {
    const response = await fetch(`${apiBase}/generate`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prompt, model })
    });

    if (!response.ok) throw new Error("Gagal menghubungi server utama");

    const data = await response.json();

    // Kalau berhasil
    if (data?.imageUrl) {
      resultBox.innerHTML = `
        <img src="${data.imageUrl}" alt="Generated Image" 
             style="max-width:90%;border-radius:15px;box-shadow:0 0 20px #0ff;">
      `;
    } else {
      throw new Error(data?.message || "Server tidak memberi URL gambar");
    }

  } catch (err) {
    console.warn("Server utama gagal:", err.message);

    // fallback ke API cadangan
    try {
      const backup = await fetch("https://t2i.mcpcore.xyz/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt })
      });
      const altData = await backup.json();

      if (altData?.image) {
        resultBox.innerHTML = `
          <img src="${altData.image}" alt="Backup Image"
               style="max-width:90%;border-radius:15px;box-shadow:0 0 20px #ff0;">
          <p style="color:#0f0">✅ Gambar berhasil (backup API)</p>
        `;
      } else {
        throw new Error("Backup API juga gagal");
      }

    } catch (backupErr) {
      console.error("Backup gagal:", backupErr.message);
      resultBox.innerHTML = `
        ❌ <b>Error:</b> Gagal membuat gambar<br>
        🔧 <small>${backupErr.message}</small><br><br>
        <img src="https://picsum.photos/seed/${encodeURIComponent(prompt)}/512" 
             style="max-width:90%;border-radius:15px;box-shadow:0 0 15px #f00;">
        <p style="color:#f44">🧪 Mode demo aktif</p>
      `;
    }
  }
}

// === Fungsi ambil statistik API ===
async function loadStats() {
  try {
    const res = await fetch(`${apiBase}/stats`);
    const data = await res.json();

    statsBox.innerHTML = `
      <b>Total Requests:</b> ${data.totalRequests ?? 0}<br>
      <b>Success Rate:</b> ${data.successRate ?? 0}%<br>
      <b>Last Hour:</b> ${data.lastHourRequests ?? 0}<br>
      <small>Updated: ${new Date().toLocaleString()}</small>
    `;
  } catch (e) {
    statsBox.innerHTML = "<span style='color:red'>Gagal memuat statistik</span>";
  }
}

// Jalankan otomatis saat halaman dibuka
window.onload = loadStats;
