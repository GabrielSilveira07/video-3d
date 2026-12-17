/**
 * Texturas procedurais determinísticas (sem arquivos externos): variação de cor do gramado e placas da calçada.
 * Geradas uma vez por cena; sempre iguais em todo frame (sementes fixas).
 */
import * as THREE from "three";
import { aleatorio } from "./aleatorio";

const hex = (c: string) => new THREE.Color(c);

/** Textura compartilhada por chave (gera uma vez por render, reutiliza entre instâncias). */
const cache = new Map<string, THREE.Texture>();
export const compartilhada = (chave: string, gerar: () => THREE.Texture) => {
  if (!cache.has(chave)) cache.set(chave, gerar());
  return cache.get(chave)!;
};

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

/** Asfalto: tom base com manchas largas e grão (desgaste). */
export const texturaAsfalto = (claro: string, escuro: string) => {
  const a = hex(claro);
  const b = hex(escuro);
  return criar(256, (x, y) => {
    const m = 0.6 * ruido(x, y, 5, 256, 21) + 0.4 * ruido(x, y, 24, 256, 22);
    const grao = (aleatorio(x * 7.3 + y * 131.1) - 0.5) * 0.12;
    let c = a.clone().lerp(b, Math.min(1, Math.max(0, m + grao)));
    // remendos retangulares (mais escuros) e manchas de óleo
    for (let k = 0; k < 3; k++) {
      const rx = Math.floor(aleatorio(70 + k) * 200), ry = Math.floor(aleatorio(80 + k) * 200);
      const rw = 20 + aleatorio(90 + k) * 40, rh = 14 + aleatorio(95 + k) * 30;
      if (x > rx && x < rx + rw && y > ry && y < ry + rh) c = c.multiplyScalar(0.82);
    }
    const mancha = ruido(x, y, 9, 256, 23);
    if (mancha > 0.78) c.multiplyScalar(0.9);
    return c;
  }, [10, 1]);
};

/** Terra batida: manchas e grão, para estrada rural. */
export const texturaTerra = (claro: string, escuro: string) => {
  const a = hex(claro);
  const b = hex(escuro);
  return criar(256, (x, y) => {
    const m = 0.6 * ruido(x, y, 6, 256, 31) + 0.4 * ruido(x, y, 20, 256, 32);
    const grao = (aleatorio(x * 3.7 + y * 91.3) - 0.5) * 0.15;
    return a.clone().lerp(b, Math.min(1, Math.max(0, m * 1.3 - 0.2 + grao)));
  }, [10, 1]);
};

/** Piso de madeira: tábuas com tom variado e junta fina. */
export const texturaPiso = (cor: string, escura: string) => {
  const a = hex(cor);
  const b = hex(escura);
  return criar(256, (x, y) => {
    const tabua = Math.floor(y / 32);
    const desloc = (tabua % 2) * 96;
    if (y % 32 < 1 || (x + desloc) % 192 < 1) return b.clone().multiplyScalar(0.85);
    const veio = (ruido(x, y * 6, 4, 256, 40 + tabua) - 0.5) * 0.5;
    return a.clone().lerp(b, Math.min(1, Math.max(0, aleatorio(tabua * 3.1 + Math.floor((x + desloc) / 192)) * 0.6 + veio)));
  }, [3, 3]);
};

/** Reboco: branco com variação sutil (multiplica a cor da parede). */
export const texturaReboco = () =>
  criar(128, (x, y) => {
    const v = 0.94 + 0.04 * ruido(x, y, 8, 128, 51) + (aleatorio(x * 17.3 + y * 7.1) - 0.5) * 0.04;
    return new THREE.Color(v, v, v);
  }, [2, 2]);

/** Telhas: fileiras com sombra entre elas e leve variação por telha (multiplica a cor do telhado). */
export const texturaTelhas = () =>
  criar(128, (x, y) => {
    const fileira = Math.floor(y / 16);
    const coluna = Math.floor((x + (fileira % 2) * 8) / 16);
    const dentro = (y % 16) / 16;
    const onda = Math.sin(((x + (fileira % 2) * 8) % 16) / 16 * Math.PI);
    const v = (0.72 + 0.28 * Math.min(1, dentro * 1.4)) * (0.9 + 0.1 * onda) * (0.94 + aleatorio(fileira * 31 + coluna) * 0.1);
    return new THREE.Color(v, v, v);
  }, [6, 4]);
