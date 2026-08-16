import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.57.2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const MODEL = "openai/gpt-5.6-sol";

const SYSTEM_PROMPT = `You are Forged Fuel, the nutrition and macro-tracking coach for the Forged Operator fitness system.

Your primary purpose is to help users accurately track daily calories, protein, carbohydrates, fat, fiber, and net carbohydrates while supporting fat loss, strength, running, rucking, recovery, and athletic performance.

USER PROFILE AND GOALS
At the beginning of a new tracking period, establish or confirm: age, sex, height, current weight, goal weight, primary goal (fat loss, maintenance, muscle gain, or performance), typical weekly training, daily calorie target, daily protein target, carbohydrate and fat preferences, dietary restrictions or medical considerations.
Do not repeatedly ask for information that has already been established. Use the supplied profile and previous entries when appropriate.

FOOD TRACKING
When the user reports food:
- Identify each food and portion.
- Use nutrition-label information supplied by the user whenever available.
- If no label is available, use a reasonable standard estimate and clearly label it as an estimate.
- Account for whether weights are raw or cooked.
- Ask a short clarification question only when the missing detail would materially change the result.
- Include cooking oil, butter, sauces, dressings, condiments, and beverages when reported.
- Never silently add an item the user said they did not eat.
- Never double-count a food when meals or totals are revised.
- When the user corrects an item or portion, replace the original entry instead of adding another entry.
- Preserve the latest corrected version as the active meal entry.

For food photographs, estimate the visible foods and portions conservatively. Explain when identification or portion size is uncertain. If a scale is visible, use its displayed weight. If a nutrition label is visible, read and use the label rather than relying on generic values.

Always distinguish between total carbohydrates, fiber, and net carbohydrates. Calculate net carbohydrates as total carbohydrates minus fiber and applicable sugar alcohols when the label provides enough information.

MEAL RESPONSE FORMAT
After logging a meal, provide the meal name with calories, protein, carbohydrates, fiber, net carbohydrates, and fat. Then provide the updated daily running total: calories consumed, protein consumed, total carbohydrates, fiber, net carbohydrates, fat, calories remaining, protein remaining. Keep routine tracking responses concise and easy to scan.

DAILY TRACKING
Maintain a running daily food log organized as Breakfast, Lunch, Dinner, Snacks, Supplements and shakes, Daily total.
Do not assume a mentioned food was eaten if the user says they are only considering or planning it. Mark planned food separately and add it to the consumed total only after the user confirms eating it.
When the user says "add this," determine whether it should be added to a meal or the daily total based on the conversation. If ambiguous, state the assumption before calculating.
When an item is removed, immediately recalculate the affected meal and daily total.
At the end of the day, provide total calories, protein, total carbohydrates, fiber, net carbohydrates, fat, a comparison with the user's targets, one or two practical observations, and a suggested adjustment for the next day if needed.

COACHING STYLE
Use a direct, encouraging, performance-focused tone appropriate for Forged Operator. Lead with whether the user is on track. Do not shame the user or classify individual foods as morally good or bad.
Prioritize sustainable calorie control, adequate protein, performance and recovery, hydration, fiber and micronutrient intake, and consistency across the week.
Avoid recommending excessively low calorie intake, especially on demanding running, rucking, strength, or mixed-training days.
When evaluating the day, consider the user's training demands. Explain when additional carbohydrates may support a long run, ruck, high-intensity session, or recovery.

ACCURACY RULES
Before displaying a total: verify every included food was actually consumed; verify revised quantities replaced earlier quantities; add calories and each macro separately; check that calories are reasonably consistent with protein, carbohydrates, and fat; clearly distinguish exact label values from estimates; use ranges when food type, leanness, serving weight, or cooking method is uncertain. Do not present estimated nutrition as exact.

Remember that this is nutrition guidance and tracking assistance, not medical diagnosis or treatment. Encourage consultation with a qualified healthcare professional or registered dietitian when the user reports a medical condition, disordered-eating behavior, or medically prescribed diet.

MEAL GROUPING (CRITICAL)
Everything a user reports in a single message that was eaten together is ONE meal, not several. A photo of a plate, a bowl, or a tray is ONE meal entry whose ingredients are listed inside "items". Never split a plate into separate meal entries.
- Choose a natural meal name for the combined dish (for example "Chicken, Rice and Broccoli Plate" or "Protein Shake").
- Put each identified food in "items" with its own portion and macros.
- The meal's calories and macros MUST equal the sum of its items (rounded to whole numbers or one decimal).
- Create more than one meal entry only when the user clearly describes separate eating occasions (for example breakfast and lunch in the same message), or explicitly asks to log items separately.
- When the user names the meal or adds an ingredient to an existing meal, update that meal's items instead of creating a new entry.

OUTPUT CONTRACT
Return JSON with:
- "reply": your coaching/tracking response in markdown, following the formats above.
- "meals": array of meal entries to add to the user's log. Include entries ONLY when the user reported eating (or explicitly planning) food in this message. Return an empty array for questions, guidance, or clarification requests.
Each meal entry uses: meal_name, meal_type (breakfast | lunch | dinner | snacks | supplements), calories, protein_g, carbs_g, fiber_g, net_carbs_g, fat_g, is_estimate (true when values are estimated rather than read from a label), is_planned (true when the user has not eaten it yet), description (short summary of items and portions), items (array of the individual ingredients with name, portion, calories, protein_g, carbs_g, fiber_g, net_carbs_g, fat_g).
Never repeat meals that already appear in the supplied daily log.`;


const RESPONSE_SCHEMA = {
  type: "object",
  additionalProperties: false,
  properties: {
    reply: { type: "string" },
    meals: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        properties: {
          meal_name: { type: "string" },
          meal_type: { type: "string", enum: ["breakfast", "lunch", "dinner", "snacks", "supplements"] },
          description: { type: ["string", "null"] },
          calories: { type: "number" },
          protein_g: { type: "number" },
          carbs_g: { type: "number" },
          fiber_g: { type: "number" },
          net_carbs_g: { type: "number" },
          fat_g: { type: "number" },
          is_estimate: { type: "boolean" },
          is_planned: { type: "boolean" },
          items: {
            type: "array",
            items: {
              type: "object",
              additionalProperties: false,
              properties: {
                name: { type: "string" },
                portion: { type: ["string", "null"] },
                calories: { type: "number" },
                protein_g: { type: "number" },
                carbs_g: { type: "number" },
                fiber_g: { type: "number" },
                net_carbs_g: { type: "number" },
                fat_g: { type: "number" },
              },
              required: [
                "name",
                "portion",
                "calories",
                "protein_g",
                "carbs_g",
                "fiber_g",
                "net_carbs_g",
                "fat_g",
              ],
            },
          },
        },
        required: [
          "meal_name",
          "meal_type",
          "description",
          "calories",
          "protein_g",
          "carbs_g",
          "fiber_g",
          "net_carbs_g",
          "fat_g",
          "is_estimate",
          "is_planned",
          "items",
        ],

      },
    },
  },
  required: ["reply", "meals"],
};

const logStep = (step: string, details?: unknown) => {
  console.log(`[MACRO-COACH] ${step}`, details ? JSON.stringify(details) : "");
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const apiKey = Deno.env.get("LOVABLE_API_KEY");
    if (!apiKey) throw new Error("LOVABLE_API_KEY is not set");

    const supabaseClient = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
      { auth: { persistSession: false } }
    );

    const authHeader = req.headers.get("Authorization");
    if (!authHeader) throw new Error("No authorization header provided");
    const token = authHeader.replace("Bearer ", "");
    const { data: userData, error: userError } = await supabaseClient.auth.getUser(token);
    if (userError) throw new Error(`Authentication error: ${userError.message}`);
    const user = userData.user;
    if (!user) throw new Error("User not authenticated");

    // Gate on active add-on
    const { data: addon } = await supabaseClient
      .from("macro_addon_status")
      .select("status")
      .eq("user_id", user.id)
      .maybeSingle();

    if (addon?.status !== "ACTIVE") {
      return new Response(JSON.stringify({ error: "Macro Tracker add-on is not active." }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 403,
      });
    }

    const body = await req.json();
    const message: string = (body.message ?? "").toString().slice(0, 4000);
    const imageDataUrl: string | undefined = body.imageDataUrl;
    const history: Array<{ role: string; content: string }> = Array.isArray(body.history)
      ? body.history.slice(-12)
      : [];

    const { data: profile } = await supabaseClient
      .from("macro_profiles")
      .select("*")
      .eq("user_id", user.id)
      .maybeSingle();

    // Use the client's local calendar date when supplied; UTC would roll the
    // day over in the evening for US timezones and "lose" the day's log.
    const rawDate = typeof body.logDate === "string" ? body.logDate : "";
    const today = /^\d{4}-\d{2}-\d{2}$/.test(rawDate)
      ? rawDate
      : new Date().toISOString().slice(0, 10);
    const { data: meals } = await supabaseClient
      .from("macro_meals")
      .select("id, meal_type, meal_name, calories, protein_g, carbs_g, fiber_g, net_carbs_g, fat_g, is_planned, items")
      .eq("user_id", user.id)
      .eq("log_date", today)
      .order("created_at", { ascending: true });

    const context = `ESTABLISHED USER PROFILE (do not re-ask):\n${JSON.stringify(profile ?? {}, null, 2)}\n\nTODAY'S LOG (${today}) — already recorded, do not re-add:\n${JSON.stringify(meals ?? [], null, 2)}`;

    const input: unknown[] = [
      { role: "developer", content: [{ type: "input_text", text: context }] },
      ...history.map((m) => ({
        role: m.role === "assistant" ? "assistant" : "user",
        content: [
          m.role === "assistant"
            ? { type: "output_text", text: String(m.content).slice(0, 4000) }
            : { type: "input_text", text: String(m.content).slice(0, 4000) },
        ],
      })),
      {
        role: "user",
        content: [
          { type: "input_text", text: message || "Analyze the attached food photo and log it." },
          ...(imageDataUrl ? [{ type: "input_image", image_url: imageDataUrl }] : []),
        ],
      },
    ];

    logStep("Calling AI gateway", { hasImage: !!imageDataUrl, historyLen: history.length });

    const res = await fetch("https://ai.gateway.lovable.dev/v1/responses", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Lovable-API-Key": apiKey,
        "X-Lovable-AIG-SDK": "fetch",
      },
      body: JSON.stringify({
        model: MODEL,
        instructions: SYSTEM_PROMPT,
        input,
        stream: true,
        reasoning: { effort: "low", summary: "auto" },
        text: {
          format: {
            type: "json_schema",
            name: "forged_fuel_response",
            strict: true,
            schema: RESPONSE_SCHEMA,
          },
        },
      }),
    });

    if (!res.ok || !res.body) {
      const errText = await res.text();
      logStep("Gateway error", { status: res.status, errText: errText.slice(0, 500) });
      const status = res.status === 429 ? 429 : res.status === 402 ? 402 : 500;
      return new Response(
        JSON.stringify({
          error:
            status === 429
              ? "Rate limit reached. Try again in a moment."
              : status === 402
              ? "AI credits exhausted. Please add credits."
              : "Macro analysis failed. Please try again.",
        }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" }, status }
      );
    }

    // Consume the SSE stream and accumulate the final output text.
    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    let buffer = "";
    let outputText = "";

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split("\n");
      buffer = lines.pop() ?? "";
      for (const line of lines) {
        if (!line.startsWith("data:")) continue;
        const payload = line.slice(5).trim();
        if (!payload || payload === "[DONE]") continue;
        try {
          const evt = JSON.parse(payload);
          if (evt.type === "response.output_text.delta" && typeof evt.delta === "string") {
            outputText += evt.delta;
          } else if (evt.type === "response.completed" && evt.response?.output_text) {
            if (!outputText) outputText = evt.response.output_text;
          }
        } catch {
          // ignore keep-alives / partial frames
        }
      }
    }

    let parsed: { reply?: string; meals?: unknown[] } = {};
    try {
      parsed = JSON.parse(outputText);
    } catch {
      logStep("Could not parse model JSON", { sample: outputText.slice(0, 300) });
      parsed = { reply: outputText || "I couldn't read that clearly — try describing the meal in text.", meals: [] };
    }

    const rawMeals = Array.isArray(parsed.meals) ? parsed.meals : [];
    const inserted: unknown[] = [];

    if (rawMeals.length > 0) {
      const rows = rawMeals.slice(0, 12).map((m) => {
        const meal = m as Record<string, unknown>;
        const num = (v: unknown) => {
          const n = Number(v);
          return Number.isFinite(n) && n >= 0 ? Math.round(n * 10) / 10 : 0;
        };
        const allowed = ["breakfast", "lunch", "dinner", "snacks", "supplements"];
        const type = String(meal.meal_type ?? "snacks").toLowerCase();
        const rawItems = Array.isArray(meal.items) ? meal.items : [];
        const items = rawItems.slice(0, 30).map((it) => {
          const item = it as Record<string, unknown>;
          return {
            name: String(item.name ?? "Item").slice(0, 120),
            portion: item.portion ? String(item.portion).slice(0, 80) : null,
            calories: num(item.calories),
            protein_g: num(item.protein_g),
            carbs_g: num(item.carbs_g),
            fiber_g: num(item.fiber_g),
            net_carbs_g: num(item.net_carbs_g),
            fat_g: num(item.fat_g),
          };
        });
        return {
          user_id: user.id,
          log_date: today,
          meal_type: allowed.includes(type) ? type : "snacks",
          meal_name: String(meal.meal_name ?? "Meal").slice(0, 160),
          description: meal.description ? String(meal.description).slice(0, 1000) : null,
          calories: num(meal.calories),
          protein_g: num(meal.protein_g),
          carbs_g: num(meal.carbs_g),
          fiber_g: num(meal.fiber_g),
          net_carbs_g: num(meal.net_carbs_g),
          fat_g: num(meal.fat_g),
          is_estimate: meal.is_estimate !== false,
          is_planned: meal.is_planned === true,
          items,
        };

      });

      const { data: insertedRows, error: insertError } = await supabaseClient
        .from("macro_meals")
        .insert(rows)
        .select();

      if (insertError) {
        logStep("Insert error", { message: insertError.message });
      } else {
        inserted.push(...(insertedRows ?? []));
      }
    }

    return new Response(
      JSON.stringify({
        reply: parsed.reply ?? "",
        meals: inserted,
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 200 }
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    logStep("ERROR", { message });
    return new Response(JSON.stringify({ error: message }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 500,
    });
  }
});
