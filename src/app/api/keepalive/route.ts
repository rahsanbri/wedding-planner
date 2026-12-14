import { connection } from "next/server";

export async function GET() {
  await connection();

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseAnonKey) {
    return Response.json(
      {
        ok: false,
        status: "unconfigured",
        message: "Supabase environment variables are missing.",
        checkedAt: new Date().toISOString(),
      },
      { status: 500 },
    );
  }

  try {
    const endpoint = `${supabaseUrl.replace(/\/+$/, "")}/rest/v1/wedding_settings?select=id&limit=1`;
    const response = await fetch(endpoint, {
      method: "GET",
      headers: {
        apikey: supabaseAnonKey,
        Authorization: `Bearer ${supabaseAnonKey}`,
      },
      cache: "no-store",
    });

    if (!response.ok) {
      const errorText = await response.text().catch(() => "");
      return Response.json(
        {
          ok: false,
          status: "unhealthy",
          httpStatus: response.status,
          message: errorText || "Supabase responded with a non-OK status.",
          checkedAt: new Date().toISOString(),
        },
        { status: 503 },
      );
    }

    return Response.json(
      {
        ok: true,
        status: "healthy",
        checkedAt: new Date().toISOString(),
      },
      {
        status: 200,
        headers: {
          "Cache-Control": "no-store, max-age=0",
        },
      },
    );
  } catch (error) {
    return Response.json(
      {
        ok: false,
        status: "unreachable",
        message: error instanceof Error ? error.message : "Failed to reach Supabase",
        checkedAt: new Date().toISOString(),
      },
      { status: 503 },
    );
  }
}
