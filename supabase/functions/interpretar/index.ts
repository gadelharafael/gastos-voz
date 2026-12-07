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
    const { texto, pessoas, categorias, hoje, modo, listas } = await req.json();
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
        system: modo === "lista"
          ? `Voce organiza listas de compras/tarefas faladas em portugues. Responda SOMENTE JSON: ` +
            `{"lista": nome curto da lista se o usuario pediu para criar/usar uma lista especifica (ex.: "Churrasco"), senao null,` +
            ` "compartilhada": true se disse compartilhada/em conjunto/para nos, false se disse particular/privada/so minha, null se nao disse,` +
            ` "itens": [strings curtas, uma por item, com quantidade se citada, primeira letra maiuscula]}. ` +
            `Listas existentes: ${JSON.stringify(listas ?? [])}. Se a frase citar uma lista existente, use exatamente esse nome.`
          : `Extraia um lancamento de gasto de uma frase falada em portugues. Responda SOMENTE JSON: ` +
          `{"descricao":string curta,"valor":numero em reais,"pagador":"Rafael" | "Edilson" | "Dividido" (quem pagou; "Dividido" se a frase disser dividido/meio a meio; null se nao citar),` +
          `"categoria":uma de ${JSON.stringify(categorias ?? ["Outros"])},"data":"AAAA-MM-DD"}. ` +
          `Hoje e ${hoje}. Se nao houver data na frase use hoje.`,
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
