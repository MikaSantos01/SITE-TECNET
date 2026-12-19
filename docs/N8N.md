# Integração do formulário com o n8n

O site só faz um `POST` em JSON para um webhook do n8n. **Nenhuma chave de API fica no front-end:** credenciais de Omie, Jira e WhatsApp ficam só no n8n.

A URL fica em um único lugar: `js/config.js` → `N8N_WEBHOOK_URL`.

- Vazia: o formulário valida os dados e oferece "Enviar pelo WhatsApp" com tudo preenchido.
- Preenchida: o site envia ao n8n. Se der erro, demorar mais de 15 s (`N8N_TIMEOUT_MS`) ou a resposta trouxer `"ok": false`, o site mantém os dados e oferece o WhatsApp. Nenhum lead se perde.

## Fluxo

```
Webhook (POST /webhook/site-cotacao)
  └─ Validar (Code/IF)
       ├─ inválido → Respond to Webhook 400 { "ok": false, "erro": "..." }
       └─ válido → Switch por "tipo"
            ├─ cotacao | pesquisa_precos
            │    ├─ Omie: buscar cliente pelo CNPJ → criar se não existir
            │    ├─ Omie: criar oportunidade (CRM) com fabricante, produtos, quantidade, mensagem e UTMs
            │    └─ Avisar o comercial (e-mail / WhatsApp interno)
            └─ suporte
                 └─ Jira Service Management: criar chamado → guardar o número
       └─ (todos) Respond to Webhook 200 { "ok": true, "protocolo": "..." }
                 └─ E-mail de confirmação para quem enviou, com o protocolo
```

Dicas:

- Use **Respond to Webhook** e, no nó Webhook, "Respond: Using 'Respond to Webhook' node", para devolver o protocolo.
- Para não deixar o usuário esperando, responda logo depois de gerar o protocolo e faça os avisos e o e-mail depois da resposta.
- Protocolo sugerido: número do chamado do Jira (suporte) ou ID da oportunidade no Omie (cotação), ou um próprio, como `TEC-2026-000123`.

## Validação no n8n (não confie só no navegador)

- `consentimento_lgpd` precisa ser `true`. Se não for, recuse.
- Obrigatórios: `tipo`, `nome`, `email`, `telefone`, `cnpj`, `organizacao`. Para `suporte`, também `mensagem`.
- `tipo` ∈ `cotacao`, `suporte`, `pesquisa_precos`.
  > Hoje o formulário do site só envia `tipo: "cotacao"` (suporte vai por e-mail/WhatsApp) e não pergunta mais cargo, cidade e UF: `cargo`, `cidade` e `uf` chegam sempre vazios. Os outros tipos e campos continuam aceitos, caso voltem.
- `cnpj` com 14 caracteres (números, ou letras e números no CNPJ alfanumérico). Refaça a conta do dígito verificador.
- O honeypot (`website`) nunca chega: se estiver preenchido, o próprio navegador descarta o envio. Mesmo assim, limite a taxa de envios por IP.

## Requisição

`POST` · `Content-Type: application/json` · `Accept: application/json`

```json
{
  "tipo": "cotacao",
  "nome": "Maria Souza",
  "cargo": "Coordenadora de TI",
  "email": "maria@prefeitura.exemplo.gov.br",
  "telefone": "81999998888",
  "cnpj": "00000000000191",
  "organizacao": "Prefeitura Exemplo",
  "cidade": "Recife",
  "uf": "PE",
  "segmento": "governo",
  "fabricante": "Microsoft",
  "produtos": ["Microsoft 365", "Windows 11 Pro"],
  "quantidade": 120,
  "mensagem": "Renovação anual.",
  "consentimento_lgpd": true,
  "origem": {
    "pagina": "https://tecnetbr.com/microsoft/",
    "utm_source": "google",
    "utm_medium": "cpc",
    "utm_campaign": "m365-gov"
  },
  "enviado_em": "2026-12-18T18:02:10.421Z"
}
```

| Campo | Tipo | Observação |
|---|---|---|
| `tipo` | string | `cotacao`, `suporte` ou `pesquisa_precos` |
| `nome`, `email`, `organizacao` | string | obrigatórios |
| `cargo`, `cidade`, `uf`, `segmento`, `mensagem` | string | vazio quando não informado |
| `telefone` | string | só dígitos, com DDD |
| `cnpj` | string | 14 caracteres, sem máscara |
| `segmento` | string | `empresa`, `governo`, `educacao` ou vazio |
| `fabricante` | string | nome do fabricante, vazio em `suporte` |
| `produtos` | string[] | vazio em `suporte` |
| `quantidade` | number | `0` = não informado (e sempre `0` em `suporte`) |
| `consentimento_lgpd` | boolean | sempre `true` quando o site envia |
| `origem` | objeto | página de envio e UTMs da visita (vazias se não houver) |
| `enviado_em` | string | data e hora ISO 8601 em UTC, do navegador |

## Resposta

Sucesso (HTTP 200):

```json
{ "ok": true, "protocolo": "TEC-2026-000123" }
```

O `protocolo` é opcional. Se vier, o site mostra o número a quem enviou.

Erro: qualquer status diferente de 2xx, ou `{ "ok": false }`. O site mostra "Não conseguimos enviar agora" e oferece o WhatsApp.

## CORS

O site chama o n8n direto do navegador. No nó Webhook, em **Options → Allowed Origins (CORS)**, libere o domínio do site (ex.: `https://tecnetbr.com`). Para testar localmente, inclua também `http://localhost:5500`.

Use a URL de **produção** do webhook (`/webhook/...`), não a de teste (`/webhook-test/...`).

## Teste rápido

Com o n8n no ar, simule um envio:

```powershell
$corpo = @{ tipo='cotacao'; nome='Teste'; email='teste@exemplo.com'; telefone='81999998888'; cnpj='00000000000191'; organizacao='Teste'; consentimento_lgpd=$true; produtos=@(); origem=@{ pagina='teste' } } | ConvertTo-Json
Invoke-RestMethod -Method Post -Uri 'https://SEU-N8N/webhook/site-cotacao' -ContentType 'application/json' -Body $corpo
```
