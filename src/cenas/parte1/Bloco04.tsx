/**
 * PARTE 1 · BLOCO 4: Fábrica de projetos (37–48 s do roteiro, 11 s).
 * Começa onde o Bloco 3 termina (sala 3, junto à janela, neutro + sorriso). Lúcio anda até a
 * última sala do prédio (Escritório repetido em +X), apresenta a Fábrica de projetos, cartão
 * 80 min → 25 min e selo GANHO. Termina em neutro + sorriso, plano inteiro.
 * Sem áudio: narração e unificação ficam com a Direção. Tempos marcados para a fala do roteiro:
 * "De volta ao escritório: Fábrica de projetos! Aqui o projeto é montado."
 */
import { Audio, Sequence, staticFile, AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { usePlanos, type Vec3 } from "../../camera/camera";
import { Escritorio, PONTOS_ESCRITORIO } from "../../cenario/presets/Escritorio";
import { PALETA } from "../../estilo/tema";
import { poseNoQuadro, type MarcaPose } from "../../movimentos/pack";
import { andar, combinar, parado, reacaoTroca, velocidadeAndar } from "../../movimentos/poses";
import { CartaoCusto, SeloGanho, Titulo, TrilhaEtapas } from "../../numeros/UIParte1";
import { Lucio } from "../../personagens/Lucio";
import { rostoNoQuadro } from "../../rostos/animacao";
import { FALAS } from "../../audio/trilhas";
import { palavrasEnfase } from "../../rostos/fala";
import { acentosFala } from "../../movimentos/poses";
import { quadrosDesdeTroca } from "../../rostos/expressoes";
import { Cena3D } from "../Cena3D";

export const BLOCO04_DURACAO = 330; // 11 s
const FPS = 30;

// Valores do roteiro (mesma decisão do Bloco 3: R$ 46,46 e R$ 102,23)
const HOJE = { minutos: 80, valor: 148.69 };
const ELABORADOR = { minutos: 25, valor: 46.46 };
const GANHO = 102.23;

// Prédio em corte: sala 3 na origem, sala 4 = mesmo Escritório deslocado em +X
const SALA4_X = 14;
const INICIO: Vec3 = [PONTOS_ESCRITORIO.janela[0] + 0.3, 0, PONTOS_ESCRITORIO.janela[2] + 0.1]; // fim do Bloco 3
const RUMO: Vec3 = [2.4, 0, 0]; // direção: frente das mesas, saída pela direita
const TRECHO_SALA3 = 2; // metros visíveis na sala 3 antes de a câmera atravessar a parede
const SALA4: Vec3 = [SALA4_X, 0, 0];
const TRECHO_SALA4 = 2.4; // metros andados dentro da sala 4 até o centro

// Caminhada
const PPS = 2.6;
const V = velocidadeAndar(PPS);
const VIRA = 14;
const ANDA = 24;
const ANG_A = Math.atan2(RUMO[0] - INICIO[0], RUMO[2] - INICIO[2]);
const LA = TRECHO_SALA3;
const SAIDA_SALA3: Vec3 = [INICIO[0] + Math.sin(ANG_A) * LA, 0, INICIO[2] + Math.cos(ANG_A) * LA];
const ANDA_DUR = Math.round(((LA + TRECHO_SALA4) / V) * FPS);
const TROCA = ANDA + Math.round((LA / V) * FPS); // passa da sala 3 para a 4 (câmera atravessa a parede)
const CHEGA = ANDA + ANDA_DUR;

const posLucio = (frame: number): Vec3 => {
  const s = (Math.min(Math.max(frame - ANDA, 0), ANDA_DUR) / FPS) * V;
  if (s <= LA) {
    const k = s / LA;
    return [INICIO[0] + (SAIDA_SALA3[0] - INICIO[0]) * k, 0, INICIO[2] + (SAIDA_SALA3[2] - INICIO[2]) * k];
  }
  return [SALA4[0] - TRECHO_SALA4 + (s - LA), 0, SALA4[2]];
};

// Marcas (fala estimada: "De volta ao escritório" na caminhada, "Fábrica de projetos!" na chegada)
const TITULO = CHEGA - 4;
const CARTAO = CHEGA + 20;
const SELO = CARTAO + 60;
const VOLTA = BLOCO04_DURACAO - 40;

export const Bloco04: React.FC<{ rascunho?: boolean }> = ({ rascunho = false }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const PLANOS = usePlanos();

  const marcasPose: MarcaPose[] = [
    { de: 0, pose: "neutro" },
    { de: CHEGA + 4, pose: "apresentando", transicao: 14 },
    { de: CARTAO + 6, pose: "explicando", transicao: 14 },
    { de: SELO, pose: "comemorando", transicao: 10, molejo: true },
    { de: VOLTA, pose: "neutro", transicao: 16 },
  ];
  const marcasRosto = [
    { de: 0, expressao: "sorriso" },
    { de: CHEGA, expressao: "alegre" },
    { de: SELO, expressao: "rindo" },
    { de: VOLTA, expressao: "sorriso" },
  ];
  const rosto = rostoNoQuadro(frame, fps, { marcas: marcasRosto, fala: { fala: FALAS.parte1Bloco04, inicio: 75, humor: "feliz" } });
  const acentos = acentosFala(frame, palavrasEnfase(FALAS.parte1Bloco04).map((p) => 75 + Math.round(p.inicio * fps)));

  // De frente para a câmera → direção da caminhada (diagonal na sala 3, +X na sala 4) → de frente
  const rotY =
    frame < TROCA
      ? interpolate(frame, [VIRA, VIRA + 10], [0, ANG_A], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })
      : interpolate(frame, [TROCA, CHEGA - 4, CHEGA + 8], [Math.PI / 2, Math.PI / 2, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const pose = combinar(
    acentos,
    poseNoQuadro(frame, marcasPose),
    parado(frame, fps),
    andar(frame, { inicio: ANDA, duracao: ANDA_DUR, passosPorSegundo: PPS, animo: 1.1 }),
    reacaoTroca(frame, quadrosDesdeTroca(frame, marcasRosto)),
  );
  const pos = posLucio(frame);

  const camera = [
    PLANOS.inteiro(INICIO, 0, 0),
    PLANOS.inteiro(INICIO, ANDA, 0.1),
    PLANOS.inteiro(SAIDA_SALA3, TROCA - 10, 0.2),
    PLANOS.inteiro([SALA4[0] - TRECHO_SALA4 + 0.6, 0, 0], TROCA + 10, 0.2),
    PLANOS.inteiro(SALA4, CHEGA + 6, 0),
    PLANOS.inteiro(SALA4, SELO, 0.15),
    PLANOS.inteiro(SALA4, BLOCO04_DURACAO, 0),
  ];

  return (
    <AbsoluteFill style={{ backgroundColor: PALETA.paredeInterna }}>
      <Cena3D camera={camera} foco={[pos[0], 1.25, pos[2]]} clima="interno" rascunho={rascunho}>
        <Escritorio />
        <group position={[SALA4_X, 0, 0]}>
          <Escritorio />
        </group>
        <Lucio pose={pose} rosto={rosto} posicao={pos} rotacaoY={rotY} />
      </Cena3D>

      <TrilhaEtapas atual={frame < CHEGA - 10 ? 3 : 4} />
      <Titulo inicio={TITULO} partes={[{ t: "Fábrica de projetos", destaque: true }, { t: ": o projeto é montado" }]} />
      <CartaoCusto
        titulo="Fábrica de projetos"
        inicio={CARTAO}
        linhas={[
          { rotulo: "Fábrica de Projetos", valor: 148.69, de: CARTAO + 6 },
          { rotulo: "Etapas anteriores", valor: 235.04, de: CARTAO + 16 },
          { rotulo: "Por protocolo", valor: 383.73, de: CARTAO + 26, total: true },
        ]}
      />
      <SeloGanho base="Projeto com o Elaborador" valor={383.73} detalhe="por protocolo × 3.037" inicio={SELO} />
      <Sequence from={75}>
        <Audio src={staticFile(FALAS.parte1Bloco04.arquivo)} />
      </Sequence>
    </AbsoluteFill>
  );
};
