import { client, CHAT_MODEL, systemPrompt, Turn } from "../../../lib/claude";

export async function POST(req: Request) {
  const { topic, notes, messages } = (await req.json()) as {
    topic: string; notes: string; messages: Turn[];
  };
  const res = await client.messages.create({
    model: CHAT_MODEL,
    max_tokens: 1024,
    output_config: { effort: "low" },
    cache_control: { type: "ephemeral" },
    system: systemPrompt(topic, notes),
    messages,
  });
  const text = res.content.flatMap((b) => (b.type === "text" ? [b.text] : [])).join("");
  return Response.json({ reply: text || "Hmm, can you say that another way?" });
}
