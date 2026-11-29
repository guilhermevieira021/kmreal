# Assinatura (Cakto)

**R$ 37,90/mês, sem fidelidade, com teste grátis de 7 dias (sem cartão, 1 por e-mail).** Não há plano grátis permanente: terminado o teste sem assinatura, o app fica bloqueado (dados preservados).

## Funil

```
Página de vendas (/)  →  /cadastro (e-mail + senha)  →  app em TESTE GRÁTIS (7 dias)  →  paywall  →  Checkout Cakto
                                                            └─ webhook purchase_approved: TRIAL → ACTIVE (+30 dias)

Quem assina direto ("Já quero assinar"):
Página de vendas (/)  →  Checkout Cakto  →  /obrigado  →  /cadastro (mesmo e-mail da compra)  →  app
                                   └─ webhook purchase_approved ─┘   (+ e-mail "Seu acesso está liberado")
```

1. **`/`** é a página de vendas (pública). Quem já está logado vai direto ao `/dashboard`. Textos, FAQ, garantia e **depoimentos** ficam em `src/features/landing/content.ts`.
2. Todo link de checkout da Cakto (`NEXT_PUBLIC_CAKTO_CHECKOUT_URL`) leva o e-mail da conta (`?email=`, a Cakto preenche) e as UTMs da URL de entrada (`utm_*`, `src`, `sck`, `fbclid`, `gclid`). As UTMs ficam guardadas no aparelho por 30 dias (`src/lib/tracking-params.ts`), então a venda feita no fim do teste também é atribuída à campanha.
   - Pixel (ID em `src/features/landing/pixel-id.ts`), carregado na página de vendas, no `/cadastro` e no `/obrigado`: `PageView`; `StartTrial` + `CompleteRegistration` no cadastro; `UsouSimulador` (calculadora), `Contact` (WhatsApp) e `CliqueAssinar` ("Já quero assinar") na página de vendas. `InitiateCheckout` e `Purchase` ficam com a Cakto (mesmo pixel configurado no produto).
3. A Cakto confirma o pagamento pelo webhook. Ainda sem conta → o pagamento fica **pendente** (por até 30 dias) e o cliente recebe o e-mail com o link `/cadastro?email=...`.
4. Na Cakto, configure a **página de obrigado** como `https://SEU-APP/obrigado` (se possível com `?email=` do comprador): ela explica o próximo passo e leva ao cadastro.
5. **`/cadastro`** ("Teste grátis por 7 dias") pede só e-mail e senha. Com compra aprovada para aquele e-mail → conta paga (30 dias contados do pagamento). Sem compra → conta em **teste grátis** (`subscriptionStatus = TRIAL`, `trialEndsAt = agora + 7 dias`). Um teste por e-mail: `trialKey` (e-mail sem `+apelido` e sem pontos no Gmail) é único; repetir responde 409 `TRIAL_USED`. O cadastro dispara `StartTrial` + `CompleteRegistration` no pixel.
   - Durante o teste: acesso completo e a faixa "Faltam X dias do seu teste grátis · Assinar agora".
   - Fim do teste: paywall com o resumo do que a pessoa lançou (viagens, KM, lucro real) e o botão do checkout com o e-mail.
6. Já tinha conta com o e-mail da compra? O webhook libera na hora (e o e-mail manda para o login).

## Regra de acesso

`hasAppAccess(user)` (`src/lib/subscription.ts`) = `hasProAccess` (`plan = PRO` **e** `subscriptionStatus = ACTIVE` **e** `subscriptionExpiresAt > agora`) **ou** `isTrialActive` (`subscriptionStatus = TRIAL` **e** `trialEndsAt > agora`). Cada pagamento soma 30 dias. Vencido sem renovação → `FREE` / `EXPIRED` (ou `CANCELED`), bloqueado, dados preservados.

| Camada | Arquivo | O que faz |
|---|---|---|
| Middleware | `src/middleware.ts` + `src/auth.config.ts` | Exige login na área do app; `/` e `/obrigado` são públicas |
| Layout do app | `src/app/(app)/layout.tsx` | Sem acesso → tela "Falta liberar seu acesso" (`access-gate.tsx`) no lugar de qualquer página |
| API | `src/server/api.ts` (`authed`) | Toda rota de dados exige acesso: 403 `PRO_REQUIRED`. Só `/api/me` é aberta (`allowUnpaid`) |
| Cadastro | `src/server/account.ts` (`registerUser`) | Compra pendente (ou `LIFETIME_PRO_EMAILS`) → conta paga; senão → teste grátis de 7 dias (1 por e-mail) |

O acesso é sempre lido **do banco**, não do token de sessão: liberação e reembolso valem na hora.

## Eventos da Cakto (`POST /api/webhooks/cakto`)

| Evento | Efeito | Resposta |
|---|---|---|
| `purchase_approved` (status `paid`) | +30 dias. Sem conta → pendente + e-mail com link de cadastro | 200 `activated` / 202 `pending` |
| `subscription_renewed` (status `paid`) | +30 dias somados ao vencimento atual | 200 `activated` |
| `subscription_canceled` | Acesso segue até o fim do período pago, depois bloqueia (`CANCELED`) | 200 `canceled` |
| `refund` / `chargeback` | Acesso removido na hora (pendência sem conta é anulada) | 200 `revoked` / `no_account` |
| demais (`pix_gerado`, `purchase_refused`…) | Nenhum | 200 `ignored` |

Validações (401 em qualquer falha): JSON válido, `secret` igual a `CAKTO_WEBHOOK_SECRET`, `event` presente, e-mail e id do pedido, status `paid` na compra. Mesmo pedido + mesmo evento → 200 `duplicate`.

## Assinantes antigos (R$ 19,90)

Nada muda para eles: continuam com acesso enquanto a Cakto renovar no valor antigo. Contas FREE sem pagamento passam a ver a tela "Falta liberar seu acesso".

## Operação

- **Liberação manual** (pagou com outro e-mail): a conta precisa existir. `npm run pro:grant -- cliente@email.com "motivo"` → +30 dias, auditado em `PaymentEvent`.
- **Cortesia/equipe:** `LIFETIME_PRO_EMAILS` (também libera o cadastro sem compra).
- **Conferir configuração:** `GET /api/health` → `"payments": "configured"`.
- **Testar o webhook:**

```bash
curl -X POST https://SEU-APP/api/webhooks/cakto -H "Content-Type: application/json" \
  -d '{"secret":"SEU_SECRET","event":"purchase_approved","data":{"customer":{"email":"cliente@email.com","name":"Cliente"},"status":"paid","id":"teste-1"}}'
```
