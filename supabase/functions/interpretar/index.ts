// Edge Function: recebe o texto falado e devolve o lancamento estruturado.
// Deploy: supabase functions deploy interpretar
// Segredo: supabase secrets set ANTHROPIC_API_KEY=sk-ant-...
const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  try {
    const { texto, pessoas, hoje } = await req.json();
    const r = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "x-api-key": Deno.env.get("ANTHROPIC_API_KEY")!,
        "anthropic-version": "2023-06-01",
        "content-type": "application/json",
      },
      body: JSON.stringify({
        model: "claude-haiku-5-5",
        max_tokens: 300,
        system:
          `Extraia um lancamento de gasto de uma frase falada em portugues. Responda SOMENTE JSON: ` +
          `{"descricao":string curta,"valor":numero em reais,"pessoa":uma de ${JSON.stringify(pessoas)} (quem pagou/de quem e a conta),` +
          `"categoria":uma de [Alimentacao,Construcao,Transporte,Saude,Casa,Lazer,Outros],"data":"AAAA-MM-DD"}. ` +
          `Hoje e ${hoje}. Se nao houver data na frase use hoje. Se nao houver pessoa use null.`,
        messages: [{ role: "user", content: String(texto).slice(0, 500) }],
      }),
    });
    const j = await r.json();
    const txt = j.content?.[0]?.text ?? "{}";
    const obj = JSON.parse(txt.match(/\{[\s\S]*\}/)![0]);
    return new Response(JSON.stringify(obj), { headers: { ...CORS, "content-type": "application/json" } });
  } catch (e) {
    return new Response(JSON.stringify({ erro: String(e) }), { status: 500, headers: { ...CORS, "content-type": "application/json" } });
  }
});
