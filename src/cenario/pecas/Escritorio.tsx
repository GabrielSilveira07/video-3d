/**
 * Peças de escritório: mesa, monitor (tela com cor/estado), cadeira, planta, estante, quadro branco
 * e luminária pendente. Frente voltada para +Z. Origem no chão.
 */
import { RoundedBox } from "@react-three/drei";
import { useMemo } from "react";
import * as THREE from "three";
import { PALETA, LUZ_INTERNA } from "../../estilo/tema";
import type { Vec3 } from "../../personagens/Modelo";
import { aleatorio, entre } from "../aleatorio";

type P = { posicao: Vec3; rotacaoY?: number };

export const MESA = { altura: 0.76, largura: 1.6, profundidade: 0.8 } as const;

export const Mesa: React.FC<P> = ({ posicao, rotacaoY = 0 }) => (
  <group position={posicao} rotation={[0, rotacaoY, 0]}>
    <RoundedBox args={[MESA.largura, 0.05, MESA.profundidade]} radius={0.02} position={[0, MESA.altura, 0]} castShadow receiveShadow>
      <meshStandardMaterial color={PALETA.tampoMesa} roughness={0.45} />
    </RoundedBox>
    {[-1, 1].map((s) => (
      <RoundedBox key={s} args={[0.05, MESA.altura, MESA.profundidade - 0.1]} radius={0.015} position={[s * (MESA.largura / 2 - 0.08), MESA.altura / 2, 0]} castShadow>
        <meshStandardMaterial color={PALETA.pernaMesa} roughness={0.4} metalness={0.4} />
      </RoundedBox>
    ))}
  </group>
);

/** Conteúdo de tela (painel, planilha ou mapa), desenhado em canvas de forma determinística. */
export type ConteudoTela = "painel" | "planilha" | "mapa";
const telas = new Map<ConteudoTela, THREE.CanvasTexture>();
const texturaTela = (tipo: ConteudoTela) => {
  if (telas.has(tipo)) return telas.get(tipo)!;
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 294;
  const g = c.getContext("2d")!;
  g.fillStyle = PALETA.telaAcesa;
  g.fillRect(0, 0, 512, 294);
  g.fillStyle = PALETA.copelAzul;
  g.fillRect(0, 0, 512, 34);
  g.fillStyle = PALETA.branco;
  g.fillRect(14, 12, 90, 10);
  if (tipo === "painel") {
    [PALETA.copelLaranja, PALETA.verde, PALETA.amarelo].forEach((cor, i) => {
      g.fillStyle = "#ffffff";
      g.fillRect(16 + i * 164, 50, 150, 70);
      g.fillStyle = cor;
      g.fillRect(28 + i * 164, 64, 60, 14);
      g.fillStyle = "#c9d3de";
      g.fillRect(28 + i * 164, 90, 110, 8);
    });
    g.fillStyle = "#ffffff";
    g.fillRect(16, 136, 480, 144);
    [0.5, 0.75, 0.4, 0.9, 0.65, 0.8, 0.55, 0.95].forEach((h, i) => {
      g.fillStyle = i % 2 ? PALETA.copelAzul : PALETA.copelLaranja;
      g.fillRect(40 + i * 56, 268 - h * 115, 32, h * 115);
    });
  } else if (tipo === "planilha") {
    for (let r = 0; r < 9; r++) {
      g.fillStyle = r === 0 ? "#c9d3de" : r % 2 ? "#ffffff" : "#f0f4f8";
      g.fillRect(16, 46 + r * 26, 480, 24);
      for (let k = 0; k < 4; k++) {
        g.fillStyle = r === 0 ? PALETA.copelAzul : "#9aa7b5";
        g.fillRect(26 + k * 120, 54 + r * 26, 40 + ((r * 7 + k * 13) % 50), 7);
      }
    }
  } else {
    g.fillStyle = "#e4ecd9";
    g.fillRect(16, 46, 480, 234);
    g.strokeStyle = "#ffffff";
    g.lineWidth = 10;
    [[16, 150, 496, 130], [180, 46, 220, 280], [360, 46, 330, 280]].forEach(([a, b, x, y]) => {
      g.beginPath(); g.moveTo(a, b); g.lineTo(x, y); g.stroke();
    });
    g.strokeStyle = "#e0453a";
    g.lineWidth = 4;
    g.beginPath(); g.moveTo(60, 120); g.lineTo(200, 160); g.lineTo(340, 120); g.lineTo(450, 200); g.stroke();
    [[200, 160], [340, 120]].forEach(([x, y]) => { g.fillStyle = PALETA.copelLaranja; g.beginPath(); g.arc(x, y, 9, 0, 6.28); g.fill(); });
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  telas.set(tipo, t);
  return t;
};

/** Monitor sobre a mesa (posicao = ponto no tampo). `acesa` liga a tela com `conteudo`. */
export const Monitor: React.FC<P & { acesa?: boolean; conteudo?: ConteudoTela }> = ({ posicao, rotacaoY = 0, acesa = true, conteudo = "painel" }) => {
  const mapa = useMemo(() => (acesa ? texturaTela(conteudo) : null), [acesa, conteudo]);
  return (
  <group position={posicao} rotation={[0, rotacaoY, 0]}>
    <RoundedBox args={[0.22, 0.02, 0.16]} radius={0.008} position={[0, 0.01, 0]} castShadow>
      <meshStandardMaterial color={PALETA.pernaMesa} roughness={0.4} metalness={0.4} />
    </RoundedBox>
    <mesh position={[0, 0.17, -0.02]} castShadow>
      <boxGeometry args={[0.04, 0.32, 0.03]} />
      <meshStandardMaterial color={PALETA.pernaMesa} roughness={0.4} metalness={0.4} />
    </mesh>
    <RoundedBox args={[0.66, 0.4, 0.035]} radius={0.015} position={[0, 0.42, 0]} castShadow>
      <meshStandardMaterial color={PALETA.telaMonitor} roughness={0.35} />
    </RoundedBox>
    <mesh position={[0, 0.425, 0.019]}>
      <planeGeometry args={[0.61, 0.35]} />
      <meshStandardMaterial
        color={acesa ? "#ffffff" : PALETA.telaMonitor}
        map={mapa}
        emissive={acesa ? "#ffffff" : "#000000"}
        emissiveMap={mapa}
        emissiveIntensity={acesa ? 0.6 : 0}
        roughness={0.2}
      />
    </mesh>
    <RoundedBox args={[0.42, 0.02, 0.14]} radius={0.008} position={[0, 0.01, 0.25]} castShadow>
      <meshStandardMaterial color={PALETA.moldura} roughness={0.5} />
    </RoundedBox>
    {/* cabo descendo por trás da mesa */}
    <mesh position={[0.05, -0.36, -0.12]} castShadow>
      <cylinderGeometry args={[0.008, 0.008, 0.78, 5]} />
      <meshStandardMaterial color={PALETA.fio} roughness={0.6} />
    </mesh>
  </group>
  );
};

/** Caneca (posicao = ponto no tampo). */
export const Caneca: React.FC<{ posicao: Vec3; cor?: string }> = ({ posicao, cor = PALETA.copelLaranja }) => (
  <group position={posicao}>
    <mesh position={[0, 0.05, 0]} castShadow>
      <cylinderGeometry args={[0.04, 0.036, 0.1, 16]} />
      <meshStandardMaterial color={cor} roughness={0.35} />
    </mesh>
    <mesh position={[0.045, 0.05, 0]} rotation={[0, 0, 0]} castShadow>
      <torusGeometry args={[0.025, 0.007, 6, 12]} />
      <meshStandardMaterial color={cor} roughness={0.35} />
    </mesh>
  </group>
);

/** Pilha de papéis levemente desalinhados (posicao = ponto no tampo). */
export const Papeis: React.FC<{ posicao: Vec3; semente?: number }> = ({ posicao, semente = 1 }) => (
  <group position={posicao}>
    {[0, 1, 2, 3].map((i) => (
      <mesh key={i} position={[entre(semente + i, -0.015, 0.015), 0.004 + i * 0.004, entre(semente + i * 2, -0.015, 0.015)]} rotation={[0, entre(semente + i * 3, -0.15, 0.15), 0]} castShadow receiveShadow>
        <boxGeometry args={[0.21, 0.003, 0.297]} />
        <meshStandardMaterial color={PALETA.branco} roughness={0.8} />
      </mesh>
    ))}
  </group>
);

/** Quadro decorativo de parede (frente +Z): moldura + composição abstrata nas cores da marca. */
export const QuadroArte: React.FC<P & { largura?: number; altura?: number; semente?: number }> = ({ posicao, rotacaoY = 0, largura = 0.8, altura = 1.0, semente = 1 }) => (
  <group position={posicao} rotation={[0, rotacaoY, 0]}>
    <RoundedBox args={[largura, altura, 0.04]} radius={0.01} castShadow>
      <meshStandardMaterial color={PALETA.tampoMesa} roughness={0.5} />
    </RoundedBox>
    <mesh position={[0, 0, 0.022]}>
      <planeGeometry args={[largura - 0.12, altura - 0.12]} />
      <meshStandardMaterial color={PALETA.paredeDestaque} roughness={0.8} />
    </mesh>
    {[PALETA.copelLaranja, PALETA.copelAzul, PALETA.amarelo].map((cor, i) => (
      <mesh key={i} position={[entre(semente + i, -0.2, 0.2) * largura, entre(semente + i * 2, -0.25, 0.25) * altura, 0.025 + i * 0.001]}>
        <circleGeometry args={[entre(semente + i * 3, 0.08, 0.18), 24]} />
        <meshStandardMaterial color={cor} roughness={0.7} />
      </mesh>
    ))}
  </group>
);

/** Persiana horizontal (lâminas inclinadas): deixa passar sol em faixas. Plano ao longo de Z, em x. */
export const Persiana: React.FC<{ x: number; z0: number; z1: number; y0: number; y1: number; inclinacao?: number }> = ({ x, z0, z1, y0, y1, inclinacao = 0.6 }) => {
  const n = Math.floor((y1 - y0) / 0.09);
  return (
    <group>
      {Array.from({ length: n }, (_, i) => (
        <mesh key={i} position={[x, y0 + 0.05 + i * 0.09, (z0 + z1) / 2]} rotation={[0, 0, inclinacao]} castShadow>
          <boxGeometry args={[0.07, 0.006, z1 - z0]} />
          <meshStandardMaterial color={PALETA.moldura} roughness={0.6} />
        </mesh>
      ))}
    </group>
  );
};

export const Cadeira: React.FC<P> = ({ posicao, rotacaoY = 0 }) => (
  <group position={posicao} rotation={[0, rotacaoY, 0]}>
    <RoundedBox args={[0.5, 0.08, 0.48]} radius={0.04} position={[0, 0.48, 0]} castShadow>
      <meshStandardMaterial color={PALETA.cadeira} roughness={0.8} />
    </RoundedBox>
    <RoundedBox args={[0.48, 0.55, 0.07]} radius={0.04} position={[0, 0.82, -0.22]} rotation={[-0.12, 0, 0]} castShadow>
      <meshStandardMaterial color={PALETA.cadeira} roughness={0.8} />
    </RoundedBox>
    <mesh position={[0, 0.25, 0]} castShadow>
      <cylinderGeometry args={[0.03, 0.03, 0.45, 8]} />
      <meshStandardMaterial color={PALETA.pernaMesa} metalness={0.5} roughness={0.3} />
    </mesh>
    {[0, 1, 2, 3, 4].map((i) => (
      <mesh key={i} position={[0.17 * Math.sin((i * 2 * Math.PI) / 5), 0.04, 0.17 * Math.cos((i * 2 * Math.PI) / 5)]} rotation={[0, (i * 2 * Math.PI) / 5, 0]}>
        <boxGeometry args={[0.04, 0.03, 0.34]} />
        <meshStandardMaterial color={PALETA.pernaMesa} metalness={0.5} roughness={0.3} />
      </mesh>
    ))}
  </group>
);

export const Planta: React.FC<P & { escala?: number; semente?: number }> = ({ posicao, escala = 1, semente = 1 }) => (
  <group position={posicao} scale={escala}>
    <mesh position={[0, 0.22, 0]} castShadow receiveShadow>
      <cylinderGeometry args={[0.2, 0.15, 0.44, 16]} />
      <meshStandardMaterial color={PALETA.vaso} roughness={0.7} />
    </mesh>
    {Array.from({ length: 7 }, (_, i) => {
      const a = (i / 7) * Math.PI * 2 + aleatorio(semente + i);
      const inc = entre(semente + i * 2, 0.25, 0.6);
      return (
        <mesh key={i} position={[0.1 * Math.cos(a), 0.75, 0.1 * Math.sin(a)]} rotation={[Math.sin(a) * inc, 0, -Math.cos(a) * inc]} castShadow>
          <coneGeometry args={[0.1, 0.75, 5]} />
          <meshStandardMaterial color={i % 2 ? PALETA.folha : PALETA.folhaClara} roughness={0.8} flatShading />
        </mesh>
      );
    })}
  </group>
);

const CORES_LIVROS = [PALETA.copelAzul, PALETA.copelLaranja, PALETA.verde, PALETA.amarelo, PALETA.cadeira, PALETA.moldura];

export const Estante: React.FC<P & { semente?: number }> = ({ posicao, rotacaoY = 0, semente = 3 }) => (
  <group position={posicao} rotation={[0, rotacaoY, 0]}>
    {[0, 1, 2, 3].map((n) => (
      <RoundedBox key={n} args={[1.4, 0.04, 0.35]} radius={0.01} position={[0, 0.02 + n * 0.55, 0]} castShadow receiveShadow>
        <meshStandardMaterial color={PALETA.tampoMesa} roughness={0.5} />
      </RoundedBox>
    ))}
    {[-1, 1].map((s) => (
      <mesh key={s} position={[s * 0.7, 0.85, 0]} castShadow>
        <boxGeometry args={[0.04, 1.7, 0.35]} />
        <meshStandardMaterial color={PALETA.tampoMesa} roughness={0.5} />
      </mesh>
    ))}
    {[0, 1, 2].flatMap((n) =>
      Array.from({ length: 5 }, (_, i) => {
        if (aleatorio(semente + n * 10 + i) > 0.75) return null;
        const h = entre(semente + n * 7 + i, 0.25, 0.4);
        return (
          <mesh key={`${n}-${i}`} position={[-0.5 + i * 0.12 + n * 0.05, 0.04 + n * 0.55 + h / 2, 0]} castShadow>
            <boxGeometry args={[0.08, h, 0.24]} />
            <meshStandardMaterial color={CORES_LIVROS[Math.floor(aleatorio(semente + n + i * 3) * CORES_LIVROS.length)]} roughness={0.7} />
          </mesh>
        );
      }),
    )}
  </group>
);

export const Quadro: React.FC<P> = ({ posicao, rotacaoY = 0 }) => (
  <group position={posicao} rotation={[0, rotacaoY, 0]}>
    <RoundedBox args={[2.2, 1.2, 0.05]} radius={0.03} castShadow>
      <meshStandardMaterial color={PALETA.pernaMesa} roughness={0.4} />
    </RoundedBox>
    <mesh position={[0, 0, 0.03]}>
      <planeGeometry args={[2.1, 1.1]} />
      <meshStandardMaterial color={PALETA.branco} roughness={0.25} />
    </mesh>
    {[[-0.5, 0.25, PALETA.copelAzul, 0.7], [-0.4, 0.05, PALETA.copelLaranja, 0.5], [0.45, -0.2, PALETA.verde, 0.6]].map(([x, y, c, w], i) => (
      <mesh key={i} position={[x as number, y as number, 0.035]}>
        <planeGeometry args={[w as number, 0.05]} />
        <meshBasicMaterial color={c as string} />
      </mesh>
    ))}
  </group>
);

export const Luminaria: React.FC<{ posicao: Vec3; tetoY: number }> = ({ posicao, tetoY }) => {
  const [x, y, z] = posicao;
  return (
    <group>
      <mesh position={[x, (tetoY + y) / 2, z]}>
        <cylinderGeometry args={[0.008, 0.008, tetoY - y, 6]} />
        <meshStandardMaterial color={PALETA.fio} />
      </mesh>
      <mesh position={posicao}>
        <cylinderGeometry args={[0.12, 0.32, 0.25, 20, 1, true]} />
        <meshStandardMaterial color={PALETA.pernaMesa} roughness={0.5} side={2} />
      </mesh>
      <mesh position={[x, y - 0.08, z]}>
        <sphereGeometry args={[0.09, 12, 8]} />
        <meshStandardMaterial color={LUZ_INTERNA.luminaria.cor} emissive={LUZ_INTERNA.luminaria.cor} emissiveIntensity={2} />
      </mesh>
      <pointLight position={[x, y - 0.2, z]} color={LUZ_INTERNA.luminaria.cor} intensity={LUZ_INTERNA.luminaria.intensidade} distance={LUZ_INTERNA.luminaria.distancia} decay={2} />
    </group>
  );
};
