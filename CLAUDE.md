# Duelo de Craques

- Responda sempre em português (PT-BR).
- **Planejamento de adições:** toda rodada de conteúdo novo (listas, perguntas, jogos) começa com uma seção nova em `docs/PLANO-MELHORIAS-2026.md`. Ela traz o inventário por jogo, as metas, as fontes e o que fica de fora. No fim da rodada, registre o quadro "planejado x entregue" na mesma seção.
- Dado de 2026 só entra com fonte; o que ainda pode mudar (campeonato em andamento, final por jogar) fica de fora até ser confirmado.
- Nunca mexer no bot pessoal de finanças (instância `financas` da Evolution), nem reiniciar o container da Evolution ou os containers do Cadrius.
- Transfermarkt (decisão do dono em 26/11/2026): leitura automática só pelo módulo `src/lib/transfermarkt` (1 pedido a cada 4 s, robots.txt, User-Agent do bot, para no bloqueio e nunca contorna), rodado pelo admin na máquina dele. O robots.txt do site bloqueia agentes de IA, então o Claude não roda a coleta nem acessa as páginas (skill `transfermarkt-sync` explica o papel de cada um). `/ceapi` é proibido pelo robots.txt. O jogo só lê a base gerada, nunca o site no meio da partida. Correção do admin vale mais.
- **Novidades com imagem:** toda atualização com mudança que o grupo percebe ganha uma entrada nova no topo de `NEWS` em `src/lib/game/novidades.ts` (id = data da versão; linhas com até 48 letras; `games: ['impostor']` no que for do Impostor). O bot manda a imagem sozinho, uma vez por grupo; o comando *novidades* mostra de novo.
- Testes: `npm test`; build: `npx next build`.
- **Produção na VPS própria** (desde 29/11/2026): o bot roda no container `duelo-bot`, com o Caddy na frente, em `https://duelo.191-252-92-187.sslip.io`. Um push não publica sozinho: na VPS, rode `/opt/duelo-de-craques/deploy/vps/atualizar.sh`. O guia completo está em `docs/MIGRACAO-VPS.md`. A Vercel ficou parada (limite de CPU do plano gratuito).
