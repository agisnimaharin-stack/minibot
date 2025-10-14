async function generateImage() {
  const prompt = document.getElementById('prompt').value;
  const aspect_ratio = document.getElementById('ratio').value;
  const resultDiv = document.getElementById('result');
  resultDiv.innerHTML = '<p>⏳ Sedang membuat gambar...</p>';

  const response = await fetch('/api/generate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      prompt: prompt,
      model: 'flux',
      aspect_ratio: aspect_ratio
    })
  });

  const reader = response.body
    .pipeThrough(new TextDecoderStream())
    .pipeThrough(new TransformStream({
      transform(chunk, controller) {
        const lines = chunk.split('\n');
        const messages = lines
          .filter(line => line.startsWith('data: '))
          .map(line => JSON.parse(line.slice(6)));
        messages.forEach(data => {
          if (data.status === 'processing') {
            resultDiv.innerHTML = `<p>Processing: ${data.message}</p>`;
          } else if (data.status === 'complete') {
            const imgUrl = data.imageUrl;
            resultDiv.innerHTML = `<img src="${imgUrl}" alt="Generated Image">`;
          } else if (data.status === 'error') {
            resultDiv.innerHTML = `<p>❌ Error: ${data.message}</p>`;
          }
        });
      }
    }));

  reader.read();
                                                 }
