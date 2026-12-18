<p align="center">
  <img src="img/logo.svg" alt="Logo TECNET" width="96">
</p>

<h1 align="center">Site TECNET</h1>

<p align="center">
  Novo site institucional da <strong>Tecnet Corporation do Brasil</strong><br>
  Revenda Microsoft • Adobe • CorelDRAW • Lenovo • HP
</p>

---

## 📌 Sobre o projeto
Este repositório guarda o código do novo site da TECNET, que vai substituir o site atual [tecnetbr.com](https://tecnetbr.com).
O site deve transmitir a credibilidade de revenda oficial e gerar pedidos de cotação de **empresas, governo e instituições de ensino**.

O resumo da unificação com o segundo protótipo, as decisões e as pendências estão em [`docs/UNIFICACAO.md`](docs/UNIFICACAO.md).

## 🛠️ Tecnologias
- HTML5, CSS3 e JavaScript puro (ES modules), sem framework e sem build
- Formulário integrado ao n8n por webhook ([`docs/N8N.md`](docs/N8N.md)), com plano B pelo WhatsApp
- Consulta de CNPJ pela BrasilAPI (pública, sem chave)
- VLibras (widget oficial do gov.br)

## 📁 Estrutura de pastas
```
/
├── index.html                   → Página inicial
├── adobe/index.html             → Adobe
├── microsoft/index.html         → Microsoft (planos M365, CSP x EES)
├── politica-de-privacidade.html → Política de privacidade (REVISAR)
├── css/style.css                → Estilos (todas as cores em :root)
├── js/
│   ├── config.js                → URL do n8n, WhatsApp, BrasilAPI, VLibras
│   ├── produtos.js              → Catálogo de produtos (textos // REVISAR)
│   ├── selos.js                 → Selos de parceria (designações // REVISAR)
│   ├── main.js                  → Ponto de entrada
│   └── modulos/                 → Formulário, painel de produto, mapa, cookies etc.
├── img/                         → Logo, ícones, fotos (WebP + JPG), imagem de compartilhamento
├── arquivos/                    → Código de Conduta (PDF)
├── scripts/serve.ps1            → Servidor local de teste
└── docs/                        → Unificação e integração com o n8n
```

## ▶️ Como rodar localmente
Os scripts são ES modules, então **abrir o `index.html` direto no navegador não funciona**: é preciso um servidor.

No Windows, na pasta do projeto:
```powershell
powershell -ExecutionPolicy Bypass -File scripts/serve.ps1
```
Depois abra http://localhost:5500. Para outra porta: `-Port 5520`.

Também serve qualquer servidor estático (ex.: extensão Live Server do VS Code, ou `npx serve`).

## ✏️ Onde mudar o quê
| Quero mudar… | Arquivo |
|---|---|
| URL do n8n, número do WhatsApp | `js/config.js` |
| Produtos, descrições e modalidades | `js/produtos.js` |
| Selos de parceria | `js/selos.js` |
| Cores | `css/style.css`, bloco `:root` |
| Logo | `img/logo.svg` (ver `docs/UNIFICACAO.md`) |
| Cabeçalho e rodapé | nas 4 páginas HTML (são repetidos) |

## 🤝 Fluxo de trabalho da equipe
1. Atualize a `main` antes de começar: `git pull`
2. Crie uma branch para a tarefa: `git checkout -b nome-da-tarefa`
3. Faça commits com mensagens claras, em português
4. Envie a branch: `git push -u origin nome-da-tarefa`
5. Abra um **Pull Request** no GitHub para revisão
6. Depois da aprovação, faça o merge na `main`

> 💡 Dica: para evitar conflitos, cada pessoa trabalha em páginas diferentes ao mesmo tempo.

## 🎨 Identidade visual
- Cor principal: `#3e4095` (`--brand-500`), escala `--brand-50` a `--brand-900`
- Base clara (branco e lavanda). O escuro aparece só nas faixas de números, CTA final e rodapé.
- Logo: `img/logo.svg`

## 👥 Equipe
- [MikaSantos01](https://github.com/MikaSantos01)
- [JadsonDantas01](https://github.com/JadsonDantas01)

## 📞 Contato TECNET
- 📧 sac@tecnetbr.com
- 📱 PE: (81) 3541-4912 · SP: (11) 3230-2592
- 💬 WhatsApp: (11) 3230-2592

---
<p align="center">© TECNET – Tecnet Corporation do Brasil. Todos os direitos reservados.</p>
