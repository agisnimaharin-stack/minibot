async function initApp() {
  await loadModels();
  await loadStats();
}

async function loadModels() {
  try {
    const res = await fetch("https://subnp.com/api/free/models");
    const data = await res.json();

    const select = document.getElementById("modelSelect");
    select.innerHTML = "";

    if (data.success && data.models) {
      data.models.forEach(m => {
        const opt = document.createElement("option");
        opt.value = m.model;
        opt.textContent = `${m.model.toUpperCase()} (${m.provider})`;
        select.appendChild(opt);
      });
    } else {
      select.innerHTML = "<option disabled>Gagal memuat model</option>";
    }
  } catch (e) {
    console.error("Gagal load models:", e);
    alert("⚠️ Gagal memuat daftar model.");
  }
}

async function loadStats() {
  try {
    const res = await fetch("https://subnp.com/api/free/stats");
    const data = await res.json();

    const stats = document.getElementById("stats");
    stats.innerHTML = `
      <hr>
      <h3>📊 Statistik API</h3>
      <p>Total Requests: ${data.totalRequests ?? '-'} </p>
      <p>Success Rate: ${data.successRate ?? '-'}%</p>
      <p>Last Hour Requests: ${data.lastHourRequests ?? '-'}</p>
      <small>Updated: ${new Date(data.timestamp).toLocaleString()}</small>
    `;
  } catch (e) {
    console.error("Gagal load stats:", e);
    document.getElementById("stats").innerText = "Tidak dapat memuat statistik API.";
  }
}

async function generateImage() {
  const prompt = document.getElementById("prompt").value.trim();
  const model = document.getElementById("modelSelect").value;
  const result = document.getElementById("result");

  if (!prompt) {
    result.innerHTML = "❌ Masukkan deskripsi gambar dulu!";
    return;
  }

  result.innerHTML = "⚙️ Sedang membuat gambar...";

  try {
    const res = await fetch("https://subnp.com/api/free/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prompt, model })
    });

    // kadang server tidak kirim JSON murni → jadi kita tangkap sebagai text
    const text = await res.text();
    let data;
    try {
      data = JSON.parse(text);
    } catch {
      result.innerHTML = `<p>❌ Gagal membaca respons server:</p><pre>${text}</pre>`;
      return;
    }

    if (data.imageUrl) {
      result.innerHTML = `
        <img src="${data.imageUrl}" alt="Generated Image" style="max-width:90%;border-radius:12px;box-shadow:0 0 20px #0ff;">
        <br>
        <a href="${data.imageUrl}" download style="color:#0ff;text-decoration:none;">⬇️ Download Gambar</a>
      `;
    } else {
      result.innerHTML = `<p>❌ ${data.message || "Gagal membuat gambar."}</p>`;
    }

    loadStats(); // refresh statistik setiap kali selesai generate
  } catch (err) {
    console.error(err);
    result.innerHTML = `<p>❌ Error: ${err.message}</p>`;
  }
                               }
