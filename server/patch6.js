import fs from 'fs';

let content = fs.readFileSync('server.js', 'utf8');

const brokenRegex = /const res = await fetch\(url, \{[\s\S]*?body: JSON\.stringify\(\{[\s\S]*?model: OLLAMA_MODEL,[\s\S]*?contents: contents,[\s\S]*?config: \{ temperature: 0 \},[\s\S]*?\}\);[\s\S]*?return response\.text;/;

const correctCode = `const res = await fetch(url, {
    method: "POST",
    headers,
    body: JSON.stringify({
      model: OLLAMA_MODEL,
      prompt: prompt,
      stream: false,
      options: { temperature: 0 },
    }),
  });

  if (!res.ok) {
    const errBody = await res.text().catch(() => "");
    throw new Error(
      \`Ollama request failed (\${res.status}): \${errBody.slice(0, 200)}\`
    );
  }

  const data = await res.json();
  return data.response;
}

async function generateAI(prompt, fileBuffer = null, mimeType = null) {
  if (!process.env.GEMINI_API_KEY) {
    throw new Error("GEMINI_API_KEY is not configured in the environment.");
  }
  try {
    let contents = prompt;
    if (fileBuffer && mimeType) {
      contents = [
        {
          inlineData: {
            data: fileBuffer.toString("base64"),
            mimeType,
          },
        },
        prompt,
      ];
    }

    // Try Gemini first
    const response = await client.models.generateContent({
      model: "gemini-2.5-flash",
      contents: contents,
      config: { temperature: 0 },
    });
    return response.text;`;

const newContent = content.replace(brokenRegex, correctCode);
fs.writeFileSync('server.js', newContent, 'utf8');
console.log('Fixed exactly!');
