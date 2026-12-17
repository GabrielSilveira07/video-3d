/**
 * Rua urbana ao longo de X: asfalto rebaixado, meio-fio, faixa central tracejada e calçadas dos dois lados.
 * Calçada principal (y = 0) termina no meio-fio em z = zMeioFio; a rua vai até zMeioFio + largura.
 */
import { RoundedBox } from "@react-three/drei";
import { useMemo } from "react";
import { PALETA } from "../../estilo/tema";
import { texturaAsfalto, texturaCalcada } from "../texturas";

export const RUA = { comprimento: 90, rebaixo: 0.15 } as const;

export const Rua: React.FC<{ zMeioFio: number; largura?: number; zFundoCalcada: number }> = ({ zMeioFio, largura = 7.5, zFundoCalcada }) => {
  const asfalto = useMemo(() => {
    const t = texturaAsfalto(PALETA.asfalto, PALETA.asfaltoEscuro);
    t.repeat.set(RUA.comprimento / 9, largura / 9);
    return t;
  }, [largura]);
  const calcada = useMemo(() => {
    const t = texturaCalcada(PALETA.caminho, PALETA.caminhoJunta);
    t.repeat.set(RUA.comprimento / 1.6, (zMeioFio - zFundoCalcada) / 1.6);
    return t;
  }, [zMeioFio, zFundoCalcada]);
  const calcadaOposta = useMemo(() => {
    const t = texturaCalcada(PALETA.caminho, PALETA.caminhoJunta);
    t.repeat.set(RUA.comprimento / 1.6, 2);
    return t;
  }, []);
  const zRua = zMeioFio + largura / 2;
  const zOposto = zMeioFio + largura;
  const C = RUA.comprimento;
  return (
    <group>
      {/* calçada principal */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.005, (zMeioFio + zFundoCalcada) / 2]} receiveShadow>
        <planeGeometry args={[C, zMeioFio - zFundoCalcada]} />
        <meshLambertMaterial map={calcada} />
      </mesh>
      {/* asfalto */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -RUA.rebaixo, zRua]} receiveShadow>
        <planeGeometry args={[C, largura]} />
        <meshLambertMaterial map={asfalto} />
      </mesh>
      {/* faixa central tracejada */}
      {Array.from({ length: Math.floor(C / 4) }, (_, i) => (
        <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[-C / 2 + i * 4 + 1, -RUA.rebaixo + 0.005, zRua]} receiveShadow>
          <planeGeometry args={[2, 0.14]} />
          <meshLambertMaterial color={PALETA.faixa} />
        </mesh>
      ))}
      {/* meios-fios */}
      {[zMeioFio, zOposto].map((z, i) => (
        <RoundedBox key={i} args={[C, RUA.rebaixo + 0.06, 0.22]} radius={0.03} position={[0, -RUA.rebaixo / 2 + 0.002, z + (i === 0 ? 0.11 : -0.11)]} receiveShadow castShadow>
          <meshStandardMaterial color={PALETA.meioFio} roughness={0.85} />
        </RoundedBox>
      ))}
      {/* calçada do outro lado */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.005, zOposto + 1.6]} receiveShadow>
        <planeGeometry args={[C, 3.2]} />
        <meshLambertMaterial map={calcadaOposta} />
      </mesh>
    </group>
  );
};
