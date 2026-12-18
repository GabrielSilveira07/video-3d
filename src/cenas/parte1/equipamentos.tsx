/**
 * Equipamentos de rede do Bloco 5 (placeholders low-poly, sem GLB): religador (RA), banco de reguladores
 * de tensão (BRT) e chave a gás SF6, presos a um poste do preset Urbano. + etiqueta 2D.
 * Se forem aparecer em close, trocar por modelo do agente `forma`.
 */
import { spring, useCurrentFrame, useVideoConfig } from "remotion";
import { FONTE, PALETA } from "../../estilo/tema";

const Z_POSTE = 0.95; // linha de postes do Urbano
const FRENTE = Z_POSTE + 0.32; // equipamento na face da rua

const Caixa: React.FC<{ p: [number, number, number]; t: [number, number, number]; cor: string }> = ({ p, t, cor }) => (
  <mesh position={p} castShadow receiveShadow>
    <boxGeometry args={t} />
    <meshStandardMaterial color={cor} roughness={0.55} metalness={0.2} />
  </mesh>
);

const Bucha: React.FC<{ p: [number, number, number] }> = ({ p }) => (
  <mesh position={p} castShadow>
    <cylinderGeometry args={[0.035, 0.05, 0.28, 10]} />
    <meshStandardMaterial color={PALETA.isolador} roughness={0.4} />
  </mesh>
);

export const EquipamentosPoste: React.FC<{ x: number }> = ({ x }) => (
  <group>
    {/* SF6: caixa compacta no alto, com 3 buchas */}
    <Caixa p={[x, 6.55, FRENTE]} t={[0.7, 0.32, 0.32]} cor={PALETA.predio} />
    {[-0.22, 0, 0.22].map((d) => <Bucha key={d} p={[x + d, 6.85, FRENTE]} />)}
    {/* RA: religador (tanque) + caixa de controle */}
    <Caixa p={[x, 5.75, FRENTE]} t={[0.55, 0.55, 0.45]} cor={PALETA.concreto} />
    {[-0.16, 0.16].map((d) => <Bucha key={d} p={[x + d, 6.15, FRENTE]} />)}
    <Caixa p={[x, 4.95, FRENTE - 0.02]} t={[0.32, 0.42, 0.18]} cor={PALETA.grade} />
    {/* BRT: plataforma com 3 reguladores cilíndricos */}
    <Caixa p={[x, 3.6, FRENTE + 0.1]} t={[1.5, 0.08, 0.6]} cor={PALETA.pernaMesa} />
    {[-0.48, 0, 0.48].map((d) => (
      <group key={d} position={[x + d, 3.98, FRENTE + 0.1]}>
        <mesh castShadow>
          <cylinderGeometry args={[0.19, 0.19, 0.68, 16]} />
          <meshStandardMaterial color={PALETA.concreto} roughness={0.5} metalness={0.25} />
        </mesh>
        <Bucha p={[0, 0.46, 0]} />
      </group>
    ))}
  </group>
);

/** Etiqueta 2D: sigla em amarelo + nome; entra com molejo. */
export const EtiquetaEquip: React.FC<{ sigla: string; nome: string; inicio: number; x: number; y: number }> = ({ sigla, nome, inicio, x, y }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame < inicio) return null;
  const k = spring({ frame: frame - inicio, fps, config: { damping: 11, stiffness: 160, mass: 0.7 } });
  return (
    <div
      style={{
        position: "absolute", left: `${x}%`, top: `${y}%`, transform: `translate(-50%, -50%) scale(${k})`,
        fontFamily: FONTE.familia, fontWeight: FONTE.peso, display: "flex", alignItems: "center", gap: 16,
        background: PALETA.marinho, color: PALETA.branco, padding: "14px 26px 14px 14px", borderRadius: 40,
        border: `5px solid ${PALETA.texto}`, boxShadow: "0 8px 22px rgba(20,20,26,0.3)", whiteSpace: "nowrap",
      }}
    >
      <span style={{ background: PALETA.amarelo, color: PALETA.texto, borderRadius: 30, padding: "8px 18px", fontSize: 44 }}>{sigla}</span>
      <span style={{ fontSize: 34 }}>{nome}</span>
    </div>
  );
};
