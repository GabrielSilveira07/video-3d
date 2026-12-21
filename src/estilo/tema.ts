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
  ceuTopo: "#6fa6d8",
  ceuMeio: "#a9cbe6",
  ceuHorizonte: "#f2e2cc",
  sol: "#fff1d6",
  nevoa: "#dde3e3", // levemente azulada: o fundo "esfria" com a distância
  gramado: "#8cc36f",
  gramadoEscuro: "#5f9a4a",
  caminho: "#e6cfa6",
  caminhoJunta: "#d6bf96",
  palco: "#f1e4cf",
  folha: "#5f9e4f",
  folhaClara: "#7dbb5e",
  tronco: "#8a5a3c",
  fio: "#3a3f47",
  // Cenário urbano
  asfalto: "#62666d",
  asfaltoEscuro: "#53575e",
  faixa: "#f2d16b",
  meioFio: "#ddd8cf",
  muro: "#ece3d3",
  porta: "#7a5236",
  vidro: "#a9cbe3",
  moldura: "#fbf8f2",
  predio: "#cdd3d9",
  morro: "#a3c48f",
  nuvem: "#ffffff",
  concreto: "#c9c6bf",
  isolador: "#e9eef2",
  lixeira: "#2f7d4f",
  hidrante: "#d4503f",
  placaRua: "#2c6e49",
  caixaDagua: "#5b93cf",
  grade: "#3f464f",
  pneu: "#2b2e33",
  carros: "#c94f3d",
  pedra: "#a9a49b",
  gado: "#f2efe8",
  gadoMancha: "#6b4a36",
  // Cenário rural
  terra: "#a85a42", // terra roxa do Paraná
  terraEscura: "#8a4733",
  pasto: "#9bc46e",
  madeira: "#9a6b45",
  madeiraClara: "#b98b5e",
  galpao: "#b5523e",
  // Escritório
  piso: "#c89d6f",
  pisoEscuro: "#b88c60",
  paredeInterna: "#f3ede3",
  paredeDestaque: "#d9e4ea",
  tampoMesa: "#f7f3ec",
  pernaMesa: "#5b6470",
  cadeira: "#2f4a6b",
  telaMonitor: "#1e2a38",
  telaAcesa: "#e8f1fb",
  vaso: "#e8dccb",
  // Marca (validar com o manual da Copel)
  copelLaranja: "#f26f21",
  copelAzul: "#1b4f9c",
  marinho: "#14213d",
  branco: "#ffffff",
  amarelo: "#ffd23f",
  verde: "#2fb36b",
  texto: "#14141a",
} as const;

/** Variações de casas (parede, telhado): sorteadas por semente nos presets. */
export const CASAS_CORES = {
  paredes: ["#f4e8d4", "#dde9ee", "#f1d9c9", "#e9e3c6", "#e2ecdc"],
  telhados: ["#c4653f", "#9b5a43", "#5f6d7c", "#b5503b"],
} as const;

/**
 * Clima interno (escritório): janela lateral como luz principal, luz ambiente quente e névoa curta
 * (a vista da janela fica clara e desfocada). Mesmas regras: luz suave, sombra macia.
 */
export const LUZ_INTERNA = {
  hemisferio: { ceu: "#fff6ea", chao: "#d9c4a8", intensidade: 1.25 },
  janela: { cor: "#ffe9c9", intensidade: 3.4, posicao: [-9, 6, 3] as [number, number, number] },
  preenchimento: { cor: "#e6eeff", intensidade: 0.6, posicao: [6, 4, 6] as [number, number, number] },
  luminaria: { cor: "#ffe3bf", intensidade: 6, distancia: 7 },
  nevoa: { perto: 9, longe: 45 },
} as const;

/** Luz suave: céu/chão (hemisfério) + chave quente difusa + preenchimento frio + contorno. */
export const LUZ = {
  hemisferio: { ceu: "#fff4e6", chao: "#c9d9b8", intensidade: 1.0 },
  /** Reflexos suaves (estúdio procedural) nos objetos. Chão usa Lambert (não recebe reflexos) para não apagar as sombras. */
  reflexos: { intensidade: 0.22 },
  chave: { cor: "#ffe2bd", intensidade: 2.4, posicao: [8, 5.2, 5] as [number, number, number] }, // sol de fim de tarde: baixo, quente, sombras longas
  preenchimento: { cor: "#d8e6ff", intensidade: 0.85, posicao: [-6, 3, 3] as [number, number, number] },
  contorno: { cor: "#ffe0c2", intensidade: 1.7, posicao: [-3, 5, -7] as [number, number, number] },
  sombra: { mapa: 2048, area: 16, raio: 6, intensidade: 0.7, bias: -0.0004, normalBias: 0.02 },
} as const;

/**
 * Lente longa comprime a perspectiva e faz o cenário parecer maior.
 * fov é vertical (graus): 28° no horizontal; 40° no vertical (mantém um campo horizontal útil no Reels).
 */
export const LENTE = { fovHorizontal: 28, fovVertical: 40, perto: 0.1, longe: 120 } as const;
// Horizontal "nativo" mantém o mesmo enquadramento vertical do Reels: mesmo fov vertical, só ganha laterais.
export const fovDoFormato = (_largura: number, _altura: number) => LENTE.fovVertical;

/** Tone mapping Neutral (Khronos) preserva as cores estilizadas. Aplicado no pós (src/camera/camera.tsx). */
export const RENDERER = { toneMapping: THREE.NoToneMapping, sombras: "percentage" as const };

/** Profundidade de campo sutil: foco no personagem, fundo levemente desfocado (não é tilt-shift). */
export const DOF = { bokeh: 4.6, faixaFoco: 1.8, resolucao: 0.5 } as const;

/** Acabamento de lente: brilho leve nas áreas claras e granulação fina de filme (determinística). */
export const FILME = { bloom: 0.28, bloomLimiar: 0.82, grao: 0.035 } as const;

/** Perspectiva aérea: névoa na cor do horizonte dissolve o fundo e cria escala. */
export const NEVOA = { perto: 10, longe: 42 } as const;

/** Tipografia dos números e textos de tela. */
export const FONTE = { familia: "Nunito", peso: 900 } as const;
