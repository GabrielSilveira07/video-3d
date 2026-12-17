/**
 * Rede de distribuição ao longo de X: postes (poste.glb) com isoladores, três fases com flecha,
 * transformador opcional e ramais de ligação até as casas.
 */
import { Modelo, type Vec3 } from "../../personagens/Modelo";
import { PALETA } from "../../estilo/tema";
import { Fio } from "./Fio";

export const POSTE = { alturaFio: 7.69, afastamento: 0.82, alturaRamal: 6.9 } as const;

const Isolador: React.FC<{ posicao: Vec3 }> = ({ posicao }) => (
  <group position={posicao}>
    {[0, 1, 2].map((i) => (
      <mesh key={i} position={[0, -0.06 - i * 0.05, 0]} castShadow>
        <cylinderGeometry args={[0.06 - i * 0.008, 0.06 - i * 0.008, 0.025, 12]} />
        <meshStandardMaterial color={PALETA.isolador} roughness={0.2} />
      </mesh>
    ))}
  </group>
);

export const RedeEletrica: React.FC<{
  postesX: number[];
  z: number;
  transformadorEm?: number; // x do poste que recebe o transformador
  ramais?: { deX: number; para: Vec3 }[];
}> = ({ postesX, z, transformadorEm, ramais = [] }) => {
  const fases = [-POSTE.afastamento, 0, POSTE.afastamento];
  return (
    <group>
      {postesX.map((x) => (
        <group key={x}>
          <Modelo nome="poste" posicao={[x, 0, z]} rotacaoY={Math.PI / 2} />
          {fases.map((dz) => <Isolador key={dz} posicao={[x, POSTE.alturaFio + 0.06, z + dz]} />)}
        </group>
      ))}
      {postesX.slice(0, -1).flatMap((x, i) =>
        fases.map((dz) => (
          <Fio key={`${i}-${dz}`} a={[x, POSTE.alturaFio, z + dz]} b={[postesX[i + 1], POSTE.alturaFio, z + dz]} />
        )),
      )}
      {transformadorEm !== undefined && (
        <Modelo nome="transformador" posicao={[transformadorEm, 5.2, z - 0.45]} escala={0.55} />
      )}
      {ramais.map((r, i) => (
        <Fio key={i} a={[r.deX, POSTE.alturaRamal, z]} b={r.para} flecha={0.25} espessura={0.012} />
      ))}
    </group>
  );
};
