/**
 * Texturas procedurais determinísticas (sem arquivos externos): variação de cor do gramado e placas da calçada.
 * Geradas uma vez por cena; sempre iguais em todo frame (sementes fixas).
 */
import * as THREE from "three";
import { aleatorio } from "./aleatorio";

const hex = (c: string) => new THREE.Color(c);

const criar = (tamanho: number, pixel: (x: number, y: number) => THREE.Color, repetir: [number, number]) => {
  const dados = new Uint8Array(tamanho * tamanho * 4);
  for (let y = 0; y < tamanho; y++) {
    for (let x = 0; x < tamanho; x++) {
      const c = pixel(x, y).convertLinearToSRGB();
      const i = (y * tamanho + x) * 4;
      dados[i] = c.r * 255;
      dados[i + 1] = c.g * 255;
      dados[i + 2] = c.b * 255;
      dados[i + 3] = 255;
    }
  }
  const t = new THREE.DataTexture(dados, tamanho, tamanho);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(...repetir);
  t.magFilter = THREE.LinearFilter;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.generateMipmaps = true;
  t.anisotropy = 8;
  t.needsUpdate = true;
  return t;
};

/** Ruído suave e periódico (value noise em grade, interpolado), 0-1. */
const ruido = (x: number, y: number, celulas: number, tamanho: number, semente: number) => {
  const fx = (x / tamanho) * celulas;
  const fy = (y / tamanho) * celulas;
  const x0 = Math.floor(fx);
  const y0 = Math.floor(fy);
  const v = (i: number, j: number) => aleatorio(semente + ((i % celulas) + celulas) % celulas * 31.7 + (((j % celulas) + celulas) % celulas) * 97.3);
  const sx = fx - x0;
  const sy = fy - y0;
  const s = (t: number) => t * t * (3 - 2 * t);
  const a = v(x0, y0) + (v(x0 + 1, y0) - v(x0, y0)) * s(sx);
  const b = v(x0, y0 + 1) + (v(x0 + 1, y0 + 1) - v(x0, y0 + 1)) * s(sx);
  return a + (b - a) * s(sy);
};

/** Gramado: manchas largas claro/escuro + grão fino. */
export const texturaGramado = (claro: string, escuro: string) => {
  const a = hex(claro);
  const b = hex(escuro);
  return criar(256, (x, y) => {
    const m = 0.65 * ruido(x, y, 4, 256, 1) + 0.35 * ruido(x, y, 16, 256, 2);
    const grao = (aleatorio(x * 13.1 + y * 71.7) - 0.5) * 0.08;
    return a.clone().lerp(b, Math.min(1, Math.max(0, m * 1.6 - 0.45 + grao)));
  }, [14, 14]);
};

/** Calçada: placas de concreto com junta e leve variação de tom por placa. */
export const texturaCalcada = (cor: string, junta: string) => {
  const base = hex(cor);
  const j = hex(junta);
  return criar(128, (x, y) => {
    if (x % 64 < 2 || y % 64 < 2) return j.clone();
    const placa = Math.floor(x / 64) + Math.floor(y / 64) * 2;
    const tom = (aleatorio(placa * 5.3) - 0.5) * 0.06 + (ruido(x, y, 8, 128, 9) - 0.5) * 0.05;
    return base.clone().offsetHSL(0, 0, tom);
  }, [80 / 3.2, 1]);
};
