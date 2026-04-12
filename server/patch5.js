import fs from 'fs';

let content = fs.readFileSync('server.js', 'utf8');

// The file has a broken block right around Ollama request failed 
// Let's replace the broken segment exactly.

const brokenSegment = `  if (!res.ok) {
    const errBody = await res.text().catch(() => "");
    throw new Error(
      \`Ollama request failed (\${res.status}): \${errBody.slice(0, 200)}\`
    );
          inlineData: {
            data: fileBuffer.toString("base64"),
            mimeType,
          },
        },
        prompt,
      ];
    }

    // Try Gemini first`;

const fixedSegment = `  if (!res.ok) {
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

    // Try Gemini first`;

content = content.replace(brokenSegment, fixedSegment);
fs.writeFileSync('server.js', content, 'utf8');
console.log('Fixed generateAI block');
