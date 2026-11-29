import { NextResponse } from "next/server";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const pin = (searchParams.get("pin") || "").trim();

  if (!/^\d{6}$/.test(pin)) {
    return NextResponse.json({ error: "Enter a valid 6-digit PIN code" }, { status: 400 });
  }

  try {
    const res = await fetch(`https://api.postalpincode.in/pincode/${pin}`, {
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) {
      return NextResponse.json({ suggestions: [] });
    }

    const data = (await res.json()) as {
      Status?: string;
      PostOffice?: { Name: string; District: string; State: string }[] | null;
    }[];

    const first = data[0];
    if (!first || first.Status !== "Success" || !first.PostOffice?.length) {
      return NextResponse.json({ suggestions: [] });
    }

    const seen = new Set<string>();
    const suggestions: string[] = [];

    const primary = `${first.PostOffice[0].District}, ${first.PostOffice[0].State} - ${pin}`;
    seen.add(primary);
    suggestions.push(primary);

    for (const po of first.PostOffice.slice(0, 6)) {
      const label = `${po.Name}, ${po.District}, ${po.State} - ${pin}`;
      if (!seen.has(label)) {
        seen.add(label);
        suggestions.push(label);
      }
    }

    return NextResponse.json({ suggestions });
  } catch {
    return NextResponse.json({ suggestions: [] });
  }
}
