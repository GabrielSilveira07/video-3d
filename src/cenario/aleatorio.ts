/**
 * Pseudo-aleatório determinístico. Remotion renderiza frames em paralelo e fora de ordem:
 * nunca use Math.random() em cena. Mesma semente → mesmo resultado em todo frame.
 */
export const aleatorio = (semente: number): number => {
  const x = Math.sin(semente * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

export const entre = (semente: number, min: number, max: number): number =>
  min + aleatorio(semente) * (max - min);
