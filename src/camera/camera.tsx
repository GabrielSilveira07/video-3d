/**
 * Câmera e lente: rig por keyframes, planos prontos e pós-processamento (profundidade de campo).
 * Regras: lente longa (fov ~28°), movimentos lentos com easing, foco sempre no assunto principal.
 */
import { useThree } from "@react-three/fiber";
import { DepthOfField, EffectComposer, N8AO, SMAA, ToneMapping, Vignette } from "@react-three/postprocessing";
import { ToneMappingMode } from "postprocessing";
import { useLayoutEffect } from "react";
import { Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import * as THREE from "three";
import { DOF, LENTE, fovDoFormato } from "../estilo/tema";

export type Vec3 = [number, number, number];
export type QuadroCamera = { quadro: number; posicao: Vec3; alvo: Vec3; fov?: number };

const misturar = (frame: number, quadros: QuadroCamera[], chave: (q: QuadroCamera) => number) =>
  interpolate(
    frame,
    quadros.map((q) => q.quadro),
    quadros.map(chave),
    { easing: Easing.inOut(Easing.cubic), extrapolateLeft: "clamp", extrapolateRight: "clamp" },
  );

/** Estado da câmera no frame, interpolando os keyframes. */
export const cameraNoQuadro = (frame: number, quadros: QuadroCamera[], fovPadrao: number) => {
  if (quadros.length === 1) {
    const q = quadros[0];
    return { posicao: q.posicao, alvo: q.alvo, fov: q.fov ?? fovPadrao };
  }
  const v = (k: "posicao" | "alvo", i: number) => misturar(frame, quadros, (q) => q[k][i]);
  return {
    posicao: [v("posicao", 0), v("posicao", 1), v("posicao", 2)] as Vec3,
    alvo: [v("alvo", 0), v("alvo", 1), v("alvo", 2)] as Vec3,
    fov: misturar(frame, quadros, (q) => q.fov ?? fovPadrao),
  };
};

/**
 * Planos prontos em torno de um assunto (posição dos pés). Cada plano é definido pela altura visível
 * do quadro; a distância sai do fov, então o enquadramento é o mesmo no Reels e no horizontal.
 */
const TIPOS = {
  geral: { alturaVisivel: 5.5, alvoY: 1.4, alvoZ: -2, elevacao: 0.8 },
  inteiro: { alturaVisivel: 2.5, alvoY: 1.0, alvoZ: 0, elevacao: 0.4 },
  medio: { alturaVisivel: 1.6, alvoY: 1.15, alvoZ: 0, elevacao: 0.2 },
  close: { alturaVisivel: 0.95, alvoY: 1.3, alvoZ: 0, elevacao: 0.1 },
} as const;
export type TipoPlano = keyof typeof TIPOS;

/** No Reels o quadro abre um pouco mais e o assunto desce, liberando o terço superior para título/UI. */
const RETRATO = { abertura: 1.15, folgaSuperior: 0.12 } as const;

export const criarPlanos = (fov: number, retrato = false) => {
  const plano = (tipo: TipoPlano) => (a: Vec3, quadro: number, lateral = 0): QuadroCamera => {
    const t = TIPOS[tipo];
    const altura = t.alturaVisivel * (retrato ? RETRATO.abertura : 1);
    const alvoY = t.alvoY + (retrato ? altura * RETRATO.folgaSuperior : 0);
    const d = altura / (2 * Math.tan(THREE.MathUtils.degToRad(fov) / 2));
    return {
      quadro,
      fov,
      posicao: [a[0] + lateral, a[1] + alvoY + t.elevacao, a[2] + t.alvoZ + d],
      alvo: [a[0], a[1] + alvoY, a[2] + t.alvoZ],
    };
  };
  return { geral: plano("geral"), inteiro: plano("inteiro"), medio: plano("medio"), close: plano("close") };
};

/** Planos ajustados ao formato da composição atual (Reels ou horizontal). */
export const usePlanos = () => {
  const { width, height } = useVideoConfig();
  return criarPlanos(fovDoFormato(width, height), height > width);
};

/** Aplica os keyframes na câmera da cena. `respiro` adiciona micro-movimento de câmera na mão (determinístico). */
export const CameraRig: React.FC<{ quadros: QuadroCamera[]; respiro?: number }> = ({ quadros, respiro = 0.015 }) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const { posicao, alvo, fov } = cameraNoQuadro(frame, quadros, fovDoFormato(width, height));
  useLayoutEffect(() => {
    const t = frame / 30;
    camera.position.set(
      posicao[0] + respiro * Math.sin(t * 0.9),
      posicao[1] + respiro * Math.sin(t * 1.3 + 1),
      posicao[2],
    );
    camera.fov = fov;
    camera.near = LENTE.perto;
    camera.far = LENTE.longe;
    camera.updateProjectionMatrix();
    camera.lookAt(...alvo);
  });
  return null;
};

/**
 * Pós-processamento padrão: profundidade de campo no assunto, tone mapping neutro, vinheta leve e
 * SMAA (antisserrilhado). O WebGL por software do render não faz MSAA, então o SMAA é obrigatório.
 */
export const Lente: React.FC<{ foco: Vec3 }> = ({ foco }) => (
  <EffectComposer multisampling={0}>
    <N8AO aoRadius={0.6} distanceFalloff={0.8} intensity={1.6} quality="medium" halfRes color="#3a4a5a" />
    <DepthOfField target={foco} worldFocusRange={DOF.faixaFoco} bokehScale={DOF.bokeh} resolutionScale={DOF.resolucao} />
    <ToneMapping mode={ToneMappingMode.NEUTRAL} />
    <Vignette offset={0.28} darkness={0.32} />
    <SMAA />
  </EffectComposer>
);
