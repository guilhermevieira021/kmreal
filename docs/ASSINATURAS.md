# Acesso: pagamento único (Cakto)

**R$ 37,90, pagamento único, acesso vitalício.** Não há plano grátis nem teste grátis: sem compra confirmada, a conta não usa o app.

## Funil

```
Página de vendas (/)  →  Checkout Cakto  →  /obrigado  →  /cadastro (mesmo e-mail da compra)  →  app
                                   └─ webhook purchase_approved ─┘   (+ e-mail "Seu acesso está liberado")
```

1. **`/`** é a página de vendas (pública). Quem já está logado vai direto ao `/dashboard`. Textos, FAQ, garantia e **depoimentos** ficam em `src/features/landing/content.ts`.
2. O botão leva ao checkout da Cakto (`NEXT_PUBLIC_CAKTO_CHECKOUT_URL`) repassando as UTMs (`utm_*`, `src`, `sck`, `fbclid`, `gclid`) para a atribuição das campanhas.
3. A Cakto confirma o pagamento pelo webhook. Ainda sem conta → a compra fica **pendente** e o cliente recebe o e-mail com o link `/cadastro?email=...`.
4. Na Cakto, configure a **página de obrigado** como `https://SEU-APP/obrigado` (se possível com `?email=` do comprador): ela explica o próximo passo e leva ao cadastro.
5. **`/cadastro`** ("Ative seu acesso") só cria a conta se houver compra aprovada para aquele e-mail; senão responde 403 `PURCHASE_REQUIRED` ("Não encontramos uma compra com este e-mail"). Ao criar, a compra é vinculada e o acesso vitalício liberado.
6. Já tinha conta com o e-mail da compra? O webhook libera na hora (e o e-mail manda para o login).

## Regra de acesso

`hasProAccess(user)` (`src/lib/subscription.ts`): `plan = PRO` **e** `subscriptionStatus = ACTIVE` **e** `subscriptionExpiresAt > agora`. A compra única grava vencimento em `2099-12-31` (`LIFETIME_EXPIRES_ISO`) — na API aparece como `lifetime: true`.

| Camada | Arquivo | O que faz |
|---|---|---|
| Middleware | `src/middleware.ts` + `src/auth.config.ts` | Exige login na área do app; `/` e `/obrigado` são públicas |
| Layout do app | `src/app/(app)/layout.tsx` | Sem acesso → tela "Falta liberar seu acesso" (`access-gate.tsx`) no lugar de qualquer página |
| API | `src/server/api.ts` (`authed`) | Toda rota de dados exige acesso: 403 `PRO_REQUIRED`. Só `/api/me` é aberta (`allowUnpaid`) |
| Cadastro | `src/server/account.ts` (`registerUser`) | Exige compra pendente com o e-mail (ou e-mail em `LIFETIME_PRO_EMAILS`) |

O acesso é sempre lido **do banco**, não do token de sessão: liberação e reembolso valem na hora.

## Eventos da Cakto (`POST /api/webhooks/cakto`)

| Evento | Efeito | Resposta |
|---|---|---|
| `purchase_approved` (status `paid`) | **Acesso vitalício.** Sem conta → pendente + e-mail com link de cadastro | 200 `activated` / 202 `pending` |
| `refund` / `chargeback` | Acesso removido na hora (pendência sem conta é anulada) | 200 `revoked` / `no_account` |
| `subscription_renewed` | Legado (antigo plano mensal): +30 dias | 200 `activated` |
| `subscription_canceled` | Legado: acesso segue até o fim do período pago | 200 `canceled` |
| demais (`pix_gerado`, `purchase_refused`…) | Nenhum | 200 `ignored` |

Validações (401 em qualquer falha): JSON válido, `secret` igual a `CAKTO_WEBHOOK_SECRET`, `event` presente, e-mail e id do pedido, status `paid` na compra. Mesmo pedido + mesmo evento → 200 `duplicate`.

## Antigos assinantes do plano mensal

Continuam com acesso até o vencimento já pago (e enquanto a Cakto renovar). Depois disso veem a tela de liberação ("Seu plano mensal terminou") com a oferta vitalícia; os dados continuam salvos. Em **Perfil → Meu acesso** eles também podem trocar pelo vitalício. **Desative o produto de assinatura na Cakto** para não haver novas vendas mensais. Comprar o vitalício não cancela a recorrência antiga na Cakto — isso é feito lá.

Atenção: um reembolso/chargeback de qualquer cobrança do mesmo e-mail remove o acesso (inclusive o vitalício).

## Operação

- **Liberação manual** (pagou com outro e-mail): a conta precisa existir. `npm run pro:grant -- cliente@email.com "motivo"` → acesso vitalício, auditado em `PaymentEvent`.
- **Cortesia/equipe:** `LIFETIME_PRO_EMAILS` (também libera o cadastro sem compra).
- **Conferir configuração:** `GET /api/health` → `"payments": "configured"`.
- **Testar o webhook:**

```bash
curl -X POST https://SEU-APP/api/webhooks/cakto -H "Content-Type: application/json" \
  -d '{"secret":"SEU_SECRET","event":"purchase_approved","data":{"customer":{"email":"cliente@email.com","name":"Cliente"},"status":"paid","id":"teste-1"}}'
```
