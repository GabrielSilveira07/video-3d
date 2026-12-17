/**
 * Tokens visuais do projeto. Fonte única para cor, luz, lente, profundidade de campo e névoa.
 * Regra do projeto: luz suave, cores estilizadas e profundidade de campo para que ambientes
 * pequenos pareçam maiores e mais reais. Nenhuma cena define esses valores por conta própria.
 */
import * as THREE from "three";

/** Formatos de saída. Padrão do projeto: Reels vertical (referência "Beyond Copel 2027", 1080x1920, 30 fps). */
export const FORMATOS = {
  reels: { largura: 1080, altura: 1920 },
  horizontal: { largura: 1920, altura: 1080 },
} as const;
export const VIDEO = { ...FORMATOS.reels, fps: 30 } as const;

/** Paleta estilizada: saturação moderada, valores claros, sem preto puro no cenário. */
export const PALETA = {
  ceuTopo: "#8fbde3",
  ceuHorizonte: "#f3e7d6",
  nevoa: "#eadfce",
  gramado: "#8cc36f",
  gramadoEscuro: "#5f9a4a",
  caminho: "#e6cfa6",
  caminhoJunta: "#cdb48a",
  palco: "#f1e4cf",
  folha: "#5f9e4f",
  folhaClara: "#7dbb5e",
  tronco: "#8a5a3c",
  fio: "#3a3f47",
  // Marca (validar com o manual da Copel)
  copelLaranja: "#f26f21",
  copelAzul: "#1b4f9c",
  marinho: "#14213d",
  branco: "#ffffff",
  amarelo: "#ffd23f",
  verde: "#2fb36b",
  texto: "#14141a",
} as const;

/** Luz suave: céu/chão (hemisfério) + chave quente difusa + preenchimento frio + contorno. */
export const LUZ = {
  hemisferio: { ceu: "#fff4e6", chao: "#c9d9b8", intensidade: 1.0 },
  /** Reflexos suaves (estúdio procedural) nos objetos. Chão usa Lambert (não recebe reflexos) para não apagar as sombras. */
  reflexos: { intensidade: 0.22 },
  chave: { cor: "#fff0da", intensidade: 2.1, posicao: [5, 8, 6] as [number, number, number] },
  preenchimento: { cor: "#d8e6ff", intensidade: 0.85, posicao: [-6, 3, 3] as [number, number, number] },
  contorno: { cor: "#ffe0c2", intensidade: 1.7, posicao: [-3, 5, -7] as [number, number, number] },
  sombra: { mapa: 2048, area: 12, raio: 6, intensidade: 0.7, bias: -0.0004, normalBias: 0.02 },
} as const;

/**
 * Lente longa comprime a perspectiva e faz o cenário parecer maior.
 * fov é vertical (graus): 28° no horizontal; 40° no vertical (mantém um campo horizontal útil no Reels).
 */
export const LENTE = { fovHorizontal: 28, fovVertical: 40, perto: 0.1, longe: 120 } as const;
export const fovDoFormato = (largura: number, altura: number) =>
  largura >= altura ? LENTE.fovHorizontal : LENTE.fovVertical;

/** Tone mapping Neutral (Khronos) preserva as cores estilizadas. Aplicado no pós (src/camera/camera.tsx). */
export const RENDERER = { toneMapping: THREE.NoToneMapping, sombras: "percentage" as const };

/** Profundidade de campo sutil: foco no personagem, fundo levemente desfocado (não é tilt-shift). */
export const DOF = { bokeh: 3.2, faixaFoco: 2.2, resolucao: 0.5 } as const;

/** Perspectiva aérea: névoa na cor do horizonte dissolve o fundo e cria escala. */
export const NEVOA = { perto: 10, longe: 42 } as const;

/** Tipografia dos números e textos de tela. */
export const FONTE = { familia: "Nunito", peso: 900 } as const;
