/**
 * Badge numérico animado (camada 2D sobre o 3D): entra com "pop" (spring) e conta até o valor.
 * Estilo das referências: pílula colorida, fonte pesada arredondada, contorno escuro e sombra.
 */
import { Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { FONTE, PALETA } from "../estilo/tema";
import { compacto } from "./formato";

export type ContadorProps = {
  valor: number;
  inicio: number; // frame de entrada
  duracaoContagem?: number; // frames para contar de 0 até o valor
  moeda?: boolean;
  cor?: string;
  corTexto?: string;
  x: number; // posição do centro, em % da largura
  y: number; // em % da altura
  tamanho?: number; // altura da fonte em px (vídeo 1080p)
  icone?: string; // emoji/caractere opcional à esquerda
  formatar?: (n: number) => string;
};

export const Contador: React.FC<ContadorProps> = ({
  valor,
  inicio,
  duracaoContagem = 36,
  moeda,
  cor = PALETA.amarelo,
  corTexto = PALETA.texto,
  x,
  y,
  tamanho = 64,
  icone,
  formatar,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame < inicio) return null;
  const pop = spring({ frame: frame - inicio, fps, config: { damping: 11, stiffness: 160, mass: 0.7 } });
  const contagem = interpolate(frame, [inicio + 4, inicio + 4 + duracaoContagem], [0, valor], {
    easing: Easing.out(Easing.cubic),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  // Arredonda na casa exibida para o número "assentar" no valor final
  const texto = formatar ? formatar(contagem) : compacto(contagem >= valor ? valor : contagem, { moeda });
  return (
    <div
      style={{
        position: "absolute",
        left: `${x}%`,
        top: `${y}%`,
        transform: `translate(-50%, -50%) scale(${pop}) rotate(${(1 - pop) * -6}deg)`,
        background: cor,
        color: corTexto,
        fontFamily: FONTE.familia,
        fontWeight: FONTE.peso,
        fontSize: tamanho,
        lineHeight: 1,
        padding: `${tamanho * 0.28}px ${tamanho * 0.5}px`,
        borderRadius: tamanho,
        border: `${Math.round(tamanho * 0.07)}px solid ${PALETA.texto}`,
        boxShadow: `0 ${tamanho * 0.12}px 0 ${PALETA.texto}, 0 ${tamanho * 0.3}px ${tamanho * 0.5}px rgba(0,0,0,0.25)`,
        whiteSpace: "nowrap",
        display: "flex",
        alignItems: "center",
        gap: tamanho * 0.25,
        fontVariantNumeric: "tabular-nums",
        letterSpacing: "0.01em",
      }}
    >
      {icone ? <span>{icone}</span> : null}
      {texto}
    </div>
  );
};
