# Gastos por Voz

Site estático (GitHub Pages) + Supabase (banco/login) + Claude Haiku (interpreta a frase).

## Passo a passo (uma vez só)

1. **Supabase**: crie conta e um projeto em supabase.com (plano grátis).
2. **Banco**: SQL Editor → cole `supabase/schema.sql` → Run.
3. **Login**: Authentication → Users → *Add user* (você e o Edilson, com e-mail e senha).
   Depois, Authentication → Sign In / Providers → desligue *Allow new users to sign up*.
4. **Chaves**: Project Settings → API. Copie a *Project URL* e a *publishable key*
   e cole no topo do `index.html` (`SUPABASE_URL`, `SUPABASE_KEY`).
5. **IA (opcional)**: com a CLI do Supabase:
   ```
   supabase login
   supabase link --project-ref SEU_REF
   supabase secrets set ANTHROPIC_API_KEY=sk-ant-...
   supabase functions deploy interpretar
   ```
   Sem isso o app funciona com regras simples (valor, nome, descrição).
6. **Publicar**: suba esta pasta num repositório GitHub → Settings → Pages → branch `main`.
7. No iPhone: abra o link no Safari ou Chrome. Para falar, use o botão 🎤 do app; se não ouvir, toque no campo e use o 🎤 do teclado do iPhone (ditado nativo, funciona sempre). Sem APK, sem App Store.

## Regras
- "Pessoa" = **quem pagou**. O acerto divide o total do mês 50/50.
- A chave secreta da IA nunca fica no site; só na Edge Function.
