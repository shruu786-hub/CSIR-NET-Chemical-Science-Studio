export type ChatMessage = {
  role: 'user' | 'assistant';
  text: string;
};

const API_KEY = process.env.EXPO_PUBLIC_GEMINI_API_KEY;
const MODEL = process.env.EXPO_PUBLIC_GEMINI_MODEL || 'gemini-2.5-flash';

export async function askGemini(messages: ChatMessage[]): Promise<string> {
  if (!API_KEY) {
    throw new Error(
      'Gemini is not configured. Add EXPO_PUBLIC_GEMINI_API_KEY to your .env file and restart the app.'
    );
  }

  const contents = messages.slice(-40).map((message) => ({
    role: message.role === 'assistant' ? 'model' : 'user',
    parts: [{ text: message.text }],
  }));
  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent?key=${encodeURIComponent(API_KEY)}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        systemInstruction: {
          parts: [
            {
              text: 'You are a clear, supportive tutor for CSIR NET Chemical Sciences exam preparation. Explain concepts accurately, show concise step-by-step reasoning for calculations, use relevant equations and units, and say when a question is ambiguous or you are unsure.',
            },
          ],
        },
        contents,
        generationConfig: { temperature: 0.4 },
      }),
    }
  );

  const data = await response.json();
  if (!response.ok) {
    const apiMessage =
      typeof data?.error?.message === 'string' ? data.error.message : response.statusText;
    throw new Error(`Gemini request failed (${response.status}): ${apiMessage}`);
  }

  const answer = data?.candidates?.[0]?.content?.parts
    ?.map((part: { text?: string }) => part.text || '')
    .join('')
    .trim();

  if (!answer) {
    throw new Error('Gemini returned no answer. Try rephrasing your question.');
  }

  return answer;
}
