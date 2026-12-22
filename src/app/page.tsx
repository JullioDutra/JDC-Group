import Link from 'next/link';
import { MODES } from '@/lib/game/modes';

const STEPS = [
  { img: 'desafio', title: '1. Desafio', text: 'Alguém manda "iniciar jogo". O primeiro que responder "aceitar" entra.' },
  { img: 'temas', title: '2. Tema', text: `O anfitrião escolhe entre ${MODES.length} temas — ou deixa a sorte decidir. Extras: cego, relâmpago, difícil e só uma liga (Brasileirão, Premier, La Liga...).` },
  { img: 'inicio', title: '3. Regras na tela', text: 'Antes da bola rolar, uma imagem resume o tema e como vencer.' },
  { img: 'campinho', title: '4. Campinho', text: 'A cada rodada o campo é atualizado com os escalados e seus números.' },
];

const COMMANDS: Array<[string, string]> = [
  ['ativar jogos', 'liga o bot neste grupo'],
  ['iniciar jogo', 'lança um desafio'],
  ['iniciar aleatório', 'desafio com tema sorteado'],
  ['iniciar melhor time', 'clubes sorteados; IA ou grupo julga'],
  ['iniciar melhor time sem conterrâneo', 'Melhor Time com tema: não vale jogador do país do clube. Outros temas: só conterrâneo, volta ao mundo, iniciais, rodado, fiel, gigante, baixinho, das antigas, nova geração, teto, surpresa, clássico e seleções (mande temas melhor time)'],
  ['7 rodado · 1 maluco', 'regra extra depois do tema, no Duelo, na Escalação e no Draft (mande regras extras)'],
  ['aceitar', 'entra como adversário'],
  ['abrir sala', 'Escalação em Grupo (até 10) · ex.: abrir sala 1 brasileirão'],
  ['top 10', 'acertem as posições de um ranking'],
  ['top 100', 'lista de 100 (CBF, Pokémon, filmes, ilhas...): cada acerto vale a posição; não repete lista até o grupo jogar todas'],
  ['abrir que time é esse', 'time e ano pela escalação'],
  ['abrir quem é', 'o craque pelas dicas'],
  ['abrir intruso', 'marquem X; o que sobrar é o intruso'],
  ['abrir intruso do clube', 'aparece um clube (Inter de Milão, Flamengo...) e 5 jogadores: 4 jogaram lá e 1 nunca jogou. Quem acertar a letra pontua; 5 rodadas (+ liga: brasileirão, premier...)'],
  ['abrir emoji', 'adivinhe pelo emoji'],
  ['abrir relâmpago', 'perguntas rápidas, o primeiro leva'],
  ['abrir alfabeto', 'letra + categoria, sem repetir'],
  ['abrir chute certo', 'chute o número, o mais perto ganha'],
  ['abrir bandeiraço', 'de que país é a bandeira'],
  ['abrir sobrevivente', 'um item por vez; errou, perde vida'],
  ['abrir conexões', '16 nomes, 4 grupos escondidos'],
  ['abrir stop', 'a Adedonha do grupo (+ futebol ou geral)'],
  ['abrir draft', 'draft em serpente; o grupo vota'],
  ['abrir linha do tempo', 'ponha 4 acontecimentos em ordem'],
  ['abrir fato ou fake', 'verdade ou mito?'],
  ['abrir rosto borrado', 'foto do craque com só o rosto borrado'],
  ['abrir cravada', 'ranking + posição: quem é o 35º? Cravou, 100'],
  ['abrir guerra de clubes', 'cada um recebe um clube; melhor valor leva a rodada; melhor de 5 (+ liga: brasileirão, só o G12; premier...)'],
  ['abrir guerra de seleções', 'cada um recebe uma seleção; vale jogador daquele país'],
  ['abrir guerra de clubes clássicos', 'os clubes saem em pares de rivais: Fla-Flu, Gre-Nal, Superclássico...'],
  ['abrir maleta', 'abra maletas (lendas, bons, frias) e monte o melhor time; 48 temas'],
  ['abrir maleta brasil / gringa', 'só temas do futebol brasileiro, ou só de fora'],
  ['abrir duplas', 'duplas sorteadas: um recebe o segredo no privado e dá a dica, o outro adivinha; 5 rodadas'],
  ['abrir duplas geral / filmes / capitais…', 'Duplas com tema: geral, tudo ou qualquer tema do Impostor'],
  ['abrir corrida', 'cada um recebe um craque sorteado; a cada rodada sai uma categoria (gols, altura, clubes...) e você escolhe acelera, segura ou nitro. Craque bem na categoria anda; mal, volta. Pista de 20 casas, nitro só a partir da 3ª rodada e vácuo para quem ficar para trás'],
  ['abrir caô', 'o bot mostra um fato com uma lacuna; cada um inventa no privado uma resposta falsa que pareça verdade, e depois todos votam na verdade'],
  ['abrir mata-mata', 'cada um recebe um clube; a cada rodada sai um tema (casca grossa, gols...) e cada um manda um jogador do seu clube. Sai um por rodada, o pior valor (empate: sai quem mandou por último); vence o último de pé (+ liga, ou mata-mata de seleções)'],
  ['abrir palavra proibida', 'sem futebol: cada um explica uma vez. A palavra e 4 proibidas chegam no privado; quem falar uma proibida perde a palavra. Acertou, ponto para quem chutou e para quem explicou'],
  ['abrir maria vai com as outras', 'sem futebol: o bot pede "uma fruta vermelha" e cada um responde no privado. Ganha ponto quem deu a resposta da maioria; quem fica sozinho leva a ovelha negra e não pode vencer'],
  ['abrir abecedário times', 'um por vez, de A a Z: o 1º fala um time com A, o 2º com B... Quem erra, repete ou estoura o tempo está fora; vence o último de pé (36 temas: times, craques, cidades, nomes, frutas... mande temas do abecedário)'],
  ['abrir prancheta', 'jogo de estratégia: cada técnico divide 10 jogadores entre esquerda, centro e direita, em segredo no privado. Todos jogam contra todos; quem tem mais numa faixa faz o gol. Quem põe 6+ numa faixa cansa; a última rodada vale o dobro. Dúvida? Mande me explique sexta e a Sexta explica tudo, com exemplo'],
  ['abrir bingo', 'cada um recebe no privado uma cartela 4x4 de clubes, seleções, ligas, títulos, posição e década. O bot canta um craque por vez e você marca no privado a casa em que ele cabe (B3). 1ª linha, 2 linhas e cartela cheia dão prêmio; casa errada tira ponto; 1 coringa por partida (+ bingo brasil, bingo gringa)'],
  ['abrir grade rara', 'todo mundo joga a mesma grade 3x3, uma casa por rodada, e manda no privado um jogador que cumpra a linha e a coluna. Acertar vale 1; se ninguém mais lembrou dele, vale 4; lado B vale mais 1. No fim sai a Grade do Grupo com o dono de cada casa (+ grade rara completa, com as 9)'],
  ['abrir corpo mole', 'de 4 a 10 pessoas: vocês são um time só contra um rival, e uma pessoa (duas, com 7 ou mais) está vendida. O capitão escala; no privado, quem joga manda capricha ou amarela. Depois de cada derrota tem VAR: o grupo vota em quem fez corpo mole. No fim, o replay mostra tudo'],
  ['abrir desafio dos times', 'de 4 a 16 pessoas: cada uma recebe um clube e entra num mata-mata. Os jogos da fase acontecem ao mesmo tempo, com o mesmo desafio (elenco, gringo, craque, artilheiro, escalação); clube pequeno precisa de menos (+ série a)'],
  ['turbo · virada · placar secreto', 'some ao comando de um jogo de pergunta: abrir quem é turbo virada (metade do tempo; as 2 últimas rodadas valem o dobro; placar só no fim)'],
  ['extras', 'o que o admin ligou neste grupo: Treino do Dia, Cinturão, Noite do Jogo, 5 em Cartaz, Ranking da Semana, A Concentração, Fecho Com, Retrospectiva, Álbum do Grupo e Conversa da Sexta'],
  ['pior time do século', 'uma vez por dia o admin abre o pior time de um clube (Fluminense, Flamengo, Vasco, Botafogo e mais 8) e marca os torcedores, cujo voto vale 2. São 11 votações, uma por posição do 4-3-3: todos votam de 1 a 5 no PIOR. No fim sai o time no campo; faltou alguém? mande faltou + nome. Não vale ponto no ranking'],
  ['abrir batata quente', 'categoria + letra: resposta certa passa a batata para outra pessoa; o pavio é secreto e quem estourar perde 1 vida (+ futebol, geral)'],
  ['abrir telefone sem fio', 'trios: o emissor vê o segredo e manda 3 palavras, a ponte passa 2 novas, o receptor chuta; tudo no privado (+ tema do Impostor)'],
  ['abrir brasileirão', 'cada um recebe um clube do G12; pontos corridos, tema por rodada, clássico vale o dobro (+ ida e volta)'],
  ['abrir impostor pergunta', 'todos recebem uma pergunta; o impostor recebe outra e nem sabe; resposta no privado'],
  ['abrir impostor interrogatório', 'a IA faz 3 perguntas sobre o segredo; todos respondem no privado e o impostor blefa'],
  ['abrir carreira invertida', 'a trajetória aparece com os rivais dos clubes (Flamengo vira Fluminense)'],
  ['abrir trajetória', 'a carreira aparece um clube por vez; quanto antes acertar, mais vale (+ brasileirão, difícil)'],
  ['abrir leilão artilheiros', 'leilão por tema: artilheiros, mais jogos, convocados, gols pela seleção, gigantes, rodados'],
  ['… política / história', 'categoria no fim do comando (política só se pedir)'],
  ['entrar · começar', 'entra na sala · anfitrião dá a largada'],
  ['próxima', 'pula a pausa entre rodadas'],
  ['regras', 'explica o jogo'],
  ['modos', 'mostra os temas'],
  ['placar', 'campinho da partida'],
  ['ranking', 'tabela do grupo (top 10)'],
  ['ranking b', 'do 11º ao 20º'],
  ['punições', 'quem perdeu pontos por trapaça comprovada nesta temporada (só o admin pune)'],
  ['simulador', 'Brasileirão 2026: quem cai (e a página para simular)'],
  ['tempo', 'cobra quem estourou o relógio'],
  ['cancelar', 'desiste da partida'],
  ['desativar jogos', 'desliga o bot'],
];

const RESTRICTION = { none: 'qualquer jogador', club: 'clube sorteado', country: 'seleção sorteada' } as const;

export default function Home() {
  return (
    <div className="wrap">
      <header className="top">
        <Link href="/" className="brand">
          <img src="/icon.svg" alt="" />
          <span>
            <small>DUELO DE</small>CRAQUES
          </span>
        </Link>
        <Link href="/jogar" className="btn ghost">
          Simulador
        </Link>
      </header>

      <main>
        <div className="hero">
          <div>
            <h1>
              Quem entende <em>mais de bola?</em>
            </h1>
            <p>
              Um duelo 1 x 1 dentro do grupo de WhatsApp. Seis escolhas, um tema, e a IA conferindo cada jogador na
              hora.
            </p>
            <div className="cta">
              <a href="#como-funciona" className="btn">
                Como funciona
              </a>
              <Link href="/jogar" className="btn ghost">
                Testar no navegador
              </Link>
            </div>
          </div>
          <img src="/api/preview/campinho" alt="Exemplo do campinho com os jogadores escalados e seus gols" width={1080} height={1350} />
        </div>

        <section id="como-funciona">
          <p className="eyebrow">Como funciona</p>
          <h2>Tudo acontece no grupo</h2>
          <div className="steps">
            {STEPS.map((s) => (
              <figure key={s.img}>
                <img src={`/api/preview/${s.img}`} alt="" width={1080} height={1350} loading="lazy" />
                <figcaption>
                  <b>{s.title}</b>
                  {s.text}
                </figcaption>
              </figure>
            ))}
          </div>
        </section>

        <section>
          <p className="eyebrow">Temas</p>
          <h2>{MODES.length} jeitos de provar que você sabe</h2>
          <ul className="modes">
            {MODES.map((m) => (
              <li key={m.id}>
                <span className="n">{m.number}</span>
                <span>
                  <b>{m.name}</b>
                  <small>
                    {m.tagline.split(' · ')[0]} · {RESTRICTION[m.restriction]} ·{' '}
                    <span className={m.direction === 'low' ? 'low' : undefined}>
                      {m.direction === 'high' ? 'maior soma vence' : 'menor soma vence'}
                    </span>
                  </small>
                </span>
              </li>
            ))}
          </ul>
        </section>

        <section>
          <p className="eyebrow">Comandos</p>
          <h2>O que mandar no grupo</h2>
          <ul className="cmds">
            {COMMANDS.map(([cmd, what]) => (
              <li key={cmd}>
                <b>{cmd}</b>
                {what}
              </li>
            ))}
          </ul>
        </section>
      </main>

      <footer>
        Duelo de Craques · Os números vêm de IA (Maritaca) e podem ter pequenas diferenças em relação às fontes
        oficiais.
      </footer>
    </div>
  );
}
