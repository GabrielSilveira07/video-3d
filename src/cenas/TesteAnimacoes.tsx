/**
 * Vídeo de teste (sem som) de todas as animações: pack de poses em sequência com transição suave,
 * caminhada, aceno, pulo, concordar e fala com lip sync. Rótulo mostra o que está tocando.
 * Modo rascunho (sem pós-processamento, cenário neutro) para render rápido.
 */
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { FALAS } from "../audio/trilhas";
import { usePlanos } from "../camera/camera";
import { PONTOS_URBANO } from "../cenario/presets/Urbano";
import { FONTE, PALETA } from "../estilo/tema";
import { NOMES_POSES, poseNoQuadro, type MarcaPose, type NomePose } from "../movimentos/pack";
import { acentosFala, aceno, andar, combinar, concorda, parado, pulo, reacaoTroca, velocidadeAndar } from "../movimentos/poses";
import { Lucio } from "../personagens/Lucio";
import { rostoNoQuadro } from "../rostos/animacao";
import { quadrosDesdeTroca, type MarcaExpressao } from "../rostos/expressoes";
import { palavrasEnfase } from "../rostos/fala";
import { Cena3D } from "./Cena3D";

const SEGURA = 30; // frames por pose
const INTRO = 20;
const EXPRESSAO_DA_POSE: Partial<Record<NomePose, string>> = {
  confiante: "convencido", explicando: "feliz", apontando: "sorriso", apontando_cima: "surpreso", apresentando: "alegre",
  acenando: "rindo", comemorando: "rindo", pensativo: "pensativo", duvida: "duvida", surpreso: "espantado",
  preocupado: "preocupado", triste: "triste", bracos_cruzados: "desconfiado", segurando_tablet: "sereno",
  olhando_longe: "pensativo", agachado: "sorriso", sentado: "contente",
};

const FIM_POSES = INTRO + NOMES_POSES.length * SEGURA;
const ANDAR = { de: FIM_POSES + 10, dur: 120 };
const ACENO = { de: ANDAR.de + ANDAR.dur + 15, dur: 60 };
const PULO = { de: ACENO.de + ACENO.dur + 10 };
const CONCORDA = { de: PULO.de + 45 };
const FALA = { de: CONCORDA.de + 35 };
export const TESTE_DURACAO = FALA.de + 170;

const MARCAS_POSE: MarcaPose[] = NOMES_POSES.map((p, i) => ({ de: INTRO + i * SEGURA, pose: p, transicao: 14, molejo: true }));
MARCAS_POSE.push({ de: FIM_POSES, pose: "neutro", transicao: 10 });
const MARCAS_ROSTO: MarcaExpressao[] = [
  { de: 0, expressao: "sorriso" },
  ...NOMES_POSES.map((p, i) => ({ de: INTRO + i * SEGURA + 4, expressao: EXPRESSAO_DA_POSE[p] ?? "sorriso" })),
  { de: FIM_POSES, expressao: "sorriso" },
  { de: PULO.de, expressao: "alegre" },
  { de: CONCORDA.de, expressao: "sorriso" },
];

const rotulo = (f: number) => {
  if (f < INTRO) return "repouso";
  if (f < FIM_POSES) { const i = Math.floor((f - INTRO) / SEGURA); return `pose ${i + 1}/${NOMES_POSES.length}: ${NOMES_POSES[i].replace(/_/g, " ")}`; }
  if (f < ANDAR.de + ANDAR.dur) return "caminhada";
  if (f < PULO.de) return "aceno";
  if (f < CONCORDA.de) return "pulo";
  if (f < FALA.de) return "concordar";
  return "fala (lip sync)";
};

export const TesteAnimacoes: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const PLANOS = usePlanos();
  const t = Math.min(Math.max(frame - ANDAR.de, 0), ANDAR.dur) / fps;
  const x = Math.min(t * velocidadeAndar(2), 99);
  const andando = frame >= ANDAR.de && frame < ANDAR.de + ANDAR.dur;
  const volta = frame >= ANDAR.de + ANDAR.dur ? 1 : 0;
  const pos: [number, number, number] = [PONTOS_URBANO.calcada[0] - 1.6 + x - volta * 0, 0, PONTOS_URBANO.calcada[2]];
  const enfases = palavrasEnfase(FALAS.lucioOla).map((p) => FALA.de + Math.round(p.inicio * fps));
  const pose = combinar(
    poseNoQuadro(frame, MARCAS_POSE),
    parado(frame, fps),
    andar(frame, { inicio: ANDAR.de, duracao: ANDAR.dur, passosPorSegundo: 2 }),
    andando ? { raiz: { rot: [0, Math.PI / 2 - 0.4, 0] } } : {},
    aceno(frame, { inicio: ACENO.de, duracao: ACENO.dur, lado: "dir", fps }),
    pulo(frame, { inicio: PULO.de, altura: 0.35 }),
    concorda(frame, { inicio: CONCORDA.de, vezes: 2 }),
    acentosFala(frame, enfases),
    reacaoTroca(frame, quadrosDesdeTroca(frame, MARCAS_ROSTO)),
  );
  const rosto = rostoNoQuadro(frame, fps, { marcas: MARCAS_ROSTO, fala: { fala: FALAS.lucioOla, inicio: FALA.de, humor: "feliz" } });
  const alvo: [number, number, number] = [pos[0], 0, pos[2]];
  const camera = [PLANOS.inteiro(alvo, 0, 0.8)];
  return (
    <AbsoluteFill style={{ backgroundColor: PALETA.ceuHorizonte }}>
      <Cena3D camera={camera} foco={[pos[0], 1.2, pos[2]]} rascunho>
        <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[60, 60]} />
          <meshLambertMaterial color={PALETA.palco} />
        </mesh>
        <Lucio pose={pose} rosto={rosto} posicao={pos} />
      </Cena3D>
      <div style={{ position: "absolute", top: 90, width: "100%", textAlign: "center" }}>
        <span style={{ fontFamily: FONTE.familia, fontWeight: 900, fontSize: 54, color: PALETA.texto, background: PALETA.amarelo, padding: "10px 28px", borderRadius: 40 }}>
          {rotulo(frame)}
        </span>
      </div>
    </AbsoluteFill>
  );
};
