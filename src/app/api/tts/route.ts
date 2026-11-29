import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";

export async function GET(req: Request) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const text = (searchParams.get("text") || "").trim().slice(0, 450);
  const lang = searchParams.get("lang") === "en" ? "en" : "hi";

  if (!text) {
    return NextResponse.json({ error: "Text is required" }, { status: 400 });
  }

  // Prefer OpenAI TTS female voice ("nova") if OPENAI_API_KEY is configured
  const openAiKey = process.env.OPENAI_API_KEY?.trim();
  const baseUrl = process.env.OPENAI_BASE_URL || "https://api.openai.com/v1";
  if (openAiKey && baseUrl.includes("api.openai.com")) {
    try {
      const ttsRes = await fetch("https://api.openai.com/v1/audio/speech", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${openAiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: "tts-1",
          voice: "nova",
          input: text,
        }),
        signal: AbortSignal.timeout(8000),
      });
      if (ttsRes.ok) {
        const buf = await ttsRes.arrayBuffer();
        return new NextResponse(buf, {
          headers: {
            "Content-Type": "audio/mpeg",
            "Cache-Control": "no-store",
          },
        });
      }
    } catch {
      // Fall through to free TTS
    }
  }

  // Free Hindi/English TTS fallback (works even when Windows has no Hindi voice pack)
  try {
    const chunks = text.match(/.{1,180}(?:\s|$|[।.!?])/g) || [text];
    const buffers: Uint8Array[] = [];

    for (const chunk of chunks) {
      const q = chunk.trim();
      if (!q) continue;
      const ttsUrl = `https://translate.googleapis.com/translate_tts?ie=UTF-8&client=tw-ob&tl=${lang}&q=${encodeURIComponent(q)}`;
      const res = await fetch(ttsUrl, {
        headers: {
          "User-Agent": "Mozilla/5.0",
        },
        signal: AbortSignal.timeout(6000),
      });
      if (res.ok) {
        const arr = new Uint8Array(await res.arrayBuffer());
        buffers.push(arr);
      }
    }

    if (buffers.length > 0) {
      const totalLength = buffers.reduce((acc, b) => acc + b.length, 0);
      const merged = new Uint8Array(totalLength);
      let offset = 0;
      for (const b of buffers) {
        merged.set(b, offset);
        offset += b.length;
      }
      return new NextResponse(merged, {
        headers: {
          "Content-Type": "audio/mpeg",
          "Cache-Control": "no-store",
        },
      });
    }
  } catch {
    // Fall through
  }

  return NextResponse.json({ error: "TTS unavailable" }, { status: 502 });
}
