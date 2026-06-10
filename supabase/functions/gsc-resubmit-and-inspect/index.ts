// Scheduled GSC re-submit + URL Inspection for /tracks/* URLs.
// Submits sitemap, inspects each track URL, diffs against the last run,
// stores results, and returns a summary.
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

async function submitSitemap() {
  const url = `${GATEWAY}/webmasters/v3/sites/${SITE_ENC}/sitemaps/${encodeURIComponent(SITEMAP_URL)}`;
  const res = await fetch(url, { method: "PUT", headers: gscHeaders() });
  return { ok: res.ok, status: res.status, body: res.ok ? null : await res.text() };
}

async function inspectUrl(inspectionUrl: string) {
  const res = await fetch(`${GATEWAY}/v1/urlInspection/index:inspect`, {
    method: "POST",
    headers: gscHeaders(),
    body: JSON.stringify({ inspectionUrl, siteUrl: SITE }),
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) return { ok: false, status: res.status, error: json };
  const idx = json?.inspectionResult?.indexStatusResult ?? {};
  return {
    ok: true,
    verdict: idx.verdict ?? null,
    coverageState: idx.coverageState ?? null,
    indexingState: idx.indexingState ?? null,
    crawledAs: idx.crawledAs ?? null,
    lastCrawlTime: idx.lastCrawlTime ?? null,
    pageFetchState: idx.pageFetchState ?? null,
    robotsTxtState: idx.robotsTxtState ?? null,
    googleCanonical: idx.googleCanonical ?? null,
    userCanonical: idx.userCanonical ?? null,
    referringUrls: idx.referringUrls ?? null,
    raw: idx,
  };
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  try {
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    );

    const ranAt = new Date().toISOString();
    const sitemap = await submitSitemap();

    // Load latest previous snapshot per URL
    const { data: prevRows } = await supabase
      .from("gsc_inspection_runs")
      .select("url, coverage_state, verdict, indexing_state, ran_at")
      .in("url", TRACK_URLS)
      .order("ran_at", { ascending: false })
      .limit(200);

    const prevMap = new Map<string, any>();
    for (const r of prevRows ?? []) if (!prevMap.has(r.url)) prevMap.set(r.url, r);

    const results: any[] = [];
    const changes: any[] = [];

    for (const url of TRACK_URLS) {
      const r = await inspectUrl(url);
      results.push({ url, ...r });

      if (r.ok) {
        const prev = prevMap.get(url);
        const changed =
          !prev ||
          prev.coverage_state !== r.coverageState ||
          prev.verdict !== r.verdict ||
          prev.indexing_state !== r.indexingState;
        if (changed) {
          changes.push({
            url,
            from: prev
              ? { verdict: prev.verdict, coverageState: prev.coverage_state, indexingState: prev.indexing_state }
              : null,
            to: { verdict: r.verdict, coverageState: r.coverageState, indexingState: r.indexingState },
          });
        }

        await supabase.from("gsc_inspection_runs").insert({
          ran_at: ranAt,
          url,
          verdict: r.verdict,
          coverage_state: r.coverageState,
          indexing_state: r.indexingState,
          crawled_as: r.crawledAs,
          last_crawl_time: r.lastCrawlTime,
          page_fetch_state: r.pageFetchState,
          robots_txt_state: r.robotsTxtState,
          google_canonical: r.googleCanonical,
          user_canonical: r.userCanonical,
          raw: r.raw,
        });
      }
    }

    const indexed = results.filter((r) => r.ok && r.coverageState?.toLowerCase().includes("indexed") && !r.coverageState?.toLowerCase().includes("not")).length;
    const notIndexed = results.filter((r) => r.ok && r.coverageState && !r.coverageState.toLowerCase().startsWith("submitted and indexed")).length;

    const summary = {
      ran_at: ranAt,
      sitemap_submit: sitemap,
      total: TRACK_URLS.length,
      inspected: results.filter((r) => r.ok).length,
      indexed,
      not_indexed: notIndexed,
      changes,
      results: results.map((r) => ({
        url: r.url,
        verdict: r.verdict,
        coverageState: r.coverageState,
        indexingState: r.indexingState,
        lastCrawlTime: r.lastCrawlTime,
      })),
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
