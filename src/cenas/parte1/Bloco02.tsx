/**
 * PARTE 1 · BLOCO 2 · BackOffice (9,5–20 s do roteiro).
 * "Faltou informação?" → Lúcio anda da sala 1 (Análise técnica) até a sala 2 (BackOffice) do prédio
 * em corte → título, cartão de h.h e selo GANHO. Fala do Lúcio (FALAS.parte1Bloco02) com lip sync. Começa e termina em `neutro` (pose e expressão), plano `inteiro`.
 */
import { AbsoluteFill, Audio, interpolate, Sequence, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { FALAS } from "../../audio/trilhas";
import { usePlanos } from "../../camera/camera";
import { Escritorio, PONTOS_ESCRITORIO } from "../../cenario/presets/Escritorio";
import { PALETA } from "../../estilo/tema";
import { poseNoQuadro, type MarcaPose } from "../../movimentos/pack";
import { acentosFala, andar, combinar, parado, reacaoTroca, velocidadeAndar } from "../../movimentos/poses";
import { Balao, CartaoCusto, SeloGanho, Titulo, TrilhaEtapas, type LinhaCusto } from "../../numeros/UIParte1";
import { Lucio } from "../../personagens/Lucio";
import { rostoNoQuadro } from "../../rostos/animacao";
import { quadrosDesdeTroca } from "../../rostos/expressoes";
import { palavrasEnfase } from "../../rostos/fala";
import { Cena3D } from "../Cena3D";

export const BLOCO02_DURACAO = 315; // 10,5 s

/** Valores de tela (fonte: usuário). null = pendente, aparece "—". */
const VALORES = {
  tempoAtividade: 27, // h (confirmar unidade)
  horaAnalista: 84, // R$/h
  horaBackOffice: 84 as number | null, // R$/h
  ganho: null as number | null, // h
};

// Prédio em corte: sala 2 é outro Escritório deslocado em X (paredes encostadas)
const SALA2_X = 14;
const SALA1: [number, number, number] = [PONTOS_ESCRITORIO.centro[0], 0, PONTOS_ESCRITORIO.centro[2]];
const SALA2: [number, number, number] = [SALA1[0] + SALA2_X, 0, SALA1[2]];

// Caminhada: vira para +X, anda; na metade a câmera "atravessa" a parede e ele já está na sala 2
const PPS = 2.4;
const V = velocidadeAndar(PPS); // m/s
const VIRA = 40;
const ANDA = 46;
const ANDA_DUR = 104;
const TROCA_SALA = ANDA + 64; // frame em que passa da sala 1 para a 2 (fora do quadro)
const CHEGA = ANDA + ANDA_DUR;
const PERCURSO = (ANDA_DUR / 30) * V;

const xLucio = (frame: number, fps: number) => {
  const s = (Math.min(Math.max(frame - ANDA, 0), ANDA_DUR) / fps) * V;
  return frame < TROCA_SALA ? SALA1[0] + s : SALA2[0] - PERCURSO + s;
};

// Marcas
const FALA = FALAS.parte1Bloco02;
const INICIO_FALA = 6; // "Faltou informação?" junto com o balão
const BALAO = 8;
const TITULO = CHEGA + 4;
const CARTAO = CHEGA + 22;
const SELO = 238;
const VOLTA = 278; // assenta em neutro até ~294; segura parado até o fim (315)

export const Bloco02: React.FC<{ rascunho?: boolean }> = ({ rascunho = false }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const PLANOS = usePlanos();

  const marcasPose: MarcaPose[] = [
    { de: 0, pose: "neutro" },
    { de: BALAO + 6, pose: "pensativo", transicao: 14 },
    { de: VIRA - 2, pose: "neutro", transicao: 10 },
    { de: CHEGA + 6, pose: "explicando", transicao: 14 },
    { de: CARTAO + 8, pose: "apontando", transicao: 12, molejo: true },
    { de: SELO + 4, pose: "comemorando", transicao: 10, molejo: true },
    { de: VOLTA, pose: "neutro", transicao: 16 },
  ];
  const marcasRosto = [
    { de: 0, expressao: "neutro" },
    { de: BALAO + 8, expressao: "pensativo" },
    { de: VIRA, expressao: "contente" },
    { de: CHEGA + 6, expressao: "feliz" },
    { de: SELO + 4, expressao: "rindo" },
    { de: VOLTA, expressao: "neutro" },
  ];
  const rosto = rostoNoQuadro(frame, fps, { marcas: marcasRosto, fala: { fala: FALA, inicio: INICIO_FALA, humor: "feliz" } });
  const enfases = palavrasEnfase(FALA).map((p) => INICIO_FALA + Math.round(p.inicio * fps));

  // Giro: 0 → +90° (de frente para +X) antes de andar; volta para a câmera ao chegar
  const rotY = interpolate(frame, [VIRA, VIRA + 10, CHEGA - 4, CHEGA + 8], [0, Math.PI / 2, Math.PI / 2, 0], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });
  const pose = combinar(
    poseNoQuadro(frame, marcasPose),
    parado(frame, fps),
    andar(frame, { inicio: ANDA, duracao: ANDA_DUR, passosPorSegundo: PPS, animo: 1.1 }),
    reacaoTroca(frame, quadrosDesdeTroca(frame, marcasRosto)),
    acentosFala(frame, enfases),
  );
  const pos: [number, number, number] = [xLucio(frame, fps), 0, SALA1[2]];

  const em = (x: number): [number, number, number] => [x, 0, SALA1[2]];
  const camera = [
    PLANOS.inteiro(SALA1, 0, 0),
    PLANOS.inteiro(SALA1, ANDA, 0.1),
    PLANOS.inteiro(em(SALA1[0] + 1.6), TROCA_SALA - 12, 0.2),
    PLANOS.inteiro(em(SALA2[0] - 1.1), TROCA_SALA + 12, 0.2),
    PLANOS.inteiro(SALA2, CHEGA + 6, 0),
    PLANOS.inteiro(SALA2, SELO - 6, 0.15),
    PLANOS.inteiro(SALA2, VOLTA, 0),
    PLANOS.inteiro(SALA2, BLOCO02_DURACAO, 0),
  ];
  const foco: [number, number, number] = [pos[0], 1.25, pos[2]];

  const linhas: LinhaCusto[] = [
    { rotulo: "Tempo na atividade", valor: VALORES.tempoAtividade, de: CARTAO + 8, unidade: "h" },
    { rotulo: "Hora do Analista (/h)", valor: VALORES.horaAnalista, de: CARTAO + 18 },
    { rotulo: "Hora do BackOffice (/h)", valor: VALORES.horaBackOffice, de: CARTAO + 28 },
  ];

  return (
    <AbsoluteFill style={{ backgroundColor: PALETA.paredeInterna }}>
      <Cena3D camera={camera} foco={foco} clima="interno" rascunho={rascunho}>
        <Escritorio />
        <group position={[SALA2_X, 0, 0]}>
          <Escritorio />
        </group>
        <Lucio pose={pose} rosto={rosto} posicao={pos} rotacaoY={rotY} />
      </Cena3D>

      <TrilhaEtapas atual={frame >= CHEGA - 10 ? 2 : 1} />
      <Balao texto="Faltou informação?" inicio={BALAO} fim={ANDA + 20} />
      <Titulo partes={[{ t: "BackOffice:", destaque: true }, { t: " contato com o cliente" }]} inicio={TITULO} />
      <CartaoCusto titulo="BackOffice" linhas={linhas} inicio={CARTAO} />
      <SeloGanho base="h.h do Analista + BackOffice" valor={VALORES.ganho} unidade="h" inicio={SELO} />
      <Sequence from={INICIO_FALA}>
        <Audio src={staticFile(FALA.arquivo)} />
      </Sequence>
    </AbsoluteFill>
  );
};
