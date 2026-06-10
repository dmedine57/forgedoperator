// Scheduled GSC re-submit + per-track-URL status check.
// The connector gateway does not proxy URL Inspection, so we use the
// supported endpoints: re-submit the sitemap, read sitemap status,
// and run Search Analytics scoped to each /tracks/* URL to determine
// whether Google is surfacing it (impressions > 0 ⇒ indexed).
// Results are stored, diffed against the previous run, and summarized.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const SITE = "sc-domain:forgedoperator.com";
const SITE_ENC = encodeURIComponent(SITE);
const SITEMAP_URL = "https://forgedoperator.com/sitemap.xml";
const TRACK_URLS = [
  "https://forgedoperator.com/tracks/lift",
  "https://forgedoperator.com/tracks/run",
  "https://forgedoperator.com/tracks/cycle",
  "https://forgedoperator.com/tracks/crossfit",
  "https://forgedoperator.com/tracks/hybrid",
  "https://forgedoperator.com/tracks/rebuild",
];
const WINDOW_DAYS = 30;
const GATEWAY = "https://connector-gateway.lovable.dev/google_search_console";

function gscHeaders() {
  const lovable = Deno.env.get("LOVABLE_API_KEY");
  const gsc = Deno.env.get("GOOGLE_SEARCH_CONSOLE_API_KEY");
  if (!lovable || !gsc) throw new Error("Missing LOVABLE_API_KEY or GOOGLE_SEARCH_CONSOLE_API_KEY");
  return {
    Authorization: `Bearer ${lovable}`,
    "X-Connection-Api-Key": gsc,
    "Content-Type": "application/json",
  };
}

function fmtDate(d: Date) {
  return d.toISOString().slice(0, 10);
}

async function submitSitemap() {
  const url = `${GATEWAY}/webmasters/v3/sites/${SITE_ENC}/sitemaps/${encodeURIComponent(SITEMAP_URL)}`;
  const res = await fetch(url, { method: "PUT", headers: gscHeaders() });
  return { ok: res.ok, status: res.status, body: res.ok ? null : await res.text() };
}

async function getSitemapStatus() {
  const url = `${GATEWAY}/webmasters/v3/sites/${SITE_ENC}/sitemaps/${encodeURIComponent(SITEMAP_URL)}`;
  const res = await fetch(url, { headers: gscHeaders() });
  if (!res.ok) return { ok: false, status: res.status };
  const j = await res.json();
  const c = j?.contents?.[0] ?? {};
  return {
    ok: true,
    submitted: Number(c.submitted ?? 0),
    indexed: Number(c.indexed ?? 0),
    warnings: Number(j.warnings ?? 0),
    errors: Number(j.errors ?? 0),
    lastSubmitted: j.lastSubmitted ?? null,
    lastDownloaded: j.lastDownloaded ?? null,
    isPending: !!j.isPending,
  };
}

async function getPageImpressions(startDate: string, endDate: string) {
  const url = `${GATEWAY}/webmasters/v3/sites/${SITE_ENC}/searchAnalytics/query`;
  const res = await fetch(url, {
    method: "POST",
    headers: gscHeaders(),
    body: JSON.stringify({ startDate, endDate, dimensions: ["page"], rowLimit: 1000 }),
  });
  if (!res.ok) return new Map<string, { clicks: number; impressions: number; ctr: number; position: number }>();
  const j = await res.json();
  const m = new Map<string, any>();
  for (const r of j.rows ?? []) {
    const page = r.keys?.[0];
    if (page) m.set(page, { clicks: r.clicks ?? 0, impressions: r.impressions ?? 0, ctr: r.ctr ?? 0, position: r.position ?? 0 });
  }
  return m;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  try {
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    );

    const ranAt = new Date().toISOString();
    const end = new Date();
    const start = new Date(Date.now() - WINDOW_DAYS * 86400_000);
    const startDate = fmtDate(start);
    const endDate = fmtDate(end);

    const sitemapSubmit = await submitSitemap();
    const sitemapStatus = await getSitemapStatus();
    const pageMetrics = await getPageImpressions(startDate, endDate);

    // Load latest snapshot per URL for diffing
    const { data: prevRows } = await supabase
      .from("gsc_inspection_runs")
      .select("url, coverage_state, indexing_state, ran_at, raw")
      .in("url", TRACK_URLS)
      .order("ran_at", { ascending: false })
      .limit(200);
    const prevMap = new Map<string, any>();
    for (const r of prevRows ?? []) if (!prevMap.has(r.url)) prevMap.set(r.url, r);

    const results: any[] = [];
    const changes: any[] = [];

    for (const url of TRACK_URLS) {
      const metrics = pageMetrics.get(url);
      const indexed = !!metrics && metrics.impressions > 0;
      const coverageState = indexed ? "Submitted and indexed" : "Submitted, not indexed yet";
      const indexingState = indexed ? "INDEXING_ALLOWED" : "UNKNOWN";

      const prev = prevMap.get(url);
      if (!prev || prev.coverage_state !== coverageState) {
        changes.push({
          url,
          from: prev?.coverage_state ?? null,
          to: coverageState,
          metrics: metrics ?? null,
        });
      }

      const row = {
        ran_at: ranAt,
        url,
        verdict: indexed ? "PASS" : "NEUTRAL",
        coverage_state: coverageState,
        indexing_state: indexingState,
        crawled_as: null,
        last_crawl_time: null,
        page_fetch_state: null,
        robots_txt_state: null,
        google_canonical: null,
        user_canonical: null,
        raw: { metrics: metrics ?? null, window: { startDate, endDate } },
      };
      await supabase.from("gsc_inspection_runs").insert(row);

      results.push({
        url,
        coverageState,
        indexed,
        clicks: metrics?.clicks ?? 0,
        impressions: metrics?.impressions ?? 0,
        position: metrics?.position ?? null,
      });
    }

    const summary = {
      ran_at: ranAt,
      window: { startDate, endDate, days: WINDOW_DAYS },
      sitemap_submit: sitemapSubmit,
      sitemap_status: sitemapStatus,
      total: TRACK_URLS.length,
      indexed: results.filter((r) => r.indexed).length,
      not_indexed: results.filter((r) => !r.indexed).length,
      changes,
      results,
      note:
        "URL Inspection API is not exposed through the connector gateway. " +
        "Per-URL indexed state is inferred from Search Analytics impressions over the window.",
    };

    await supabase.from("gsc_inspection_summaries").insert({
      ran_at: ranAt,
      summary,
      change_count: changes.length,
    });

    return new Response(JSON.stringify(summary, null, 2), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    return new Response(JSON.stringify({ error: (e as Error).message }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
