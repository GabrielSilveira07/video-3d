import { loadFont } from "@remotion/fonts";
import { Composition, staticFile } from "remotion";
import { DEMO_DURACAO, DemoLucio } from "./cenas/DemoLucio";
import { FONTE, FORMATOS, VIDEO } from "./estilo/tema";

// Fonte empacotada em public/fonts (render offline e determinístico; o Chrome do render não acessa a web)
loadFont({ family: FONTE.familia, url: staticFile("fonts/Nunito-Black.woff2"), weight: String(FONTE.peso) });

export const Root: React.FC = () => (
  <>
    {/* Validação da stack no formato padrão (Reels vertical) e no horizontal */}
    <Composition
      id="DemoLucio"
      component={DemoLucio}
      durationInFrames={DEMO_DURACAO}
      fps={VIDEO.fps}
      width={VIDEO.largura}
      height={VIDEO.altura}
    />
    <Composition
      id="DemoLucioHorizontal"
      component={DemoLucio}
      durationInFrames={DEMO_DURACAO}
      fps={VIDEO.fps}
      width={FORMATOS.horizontal.largura}
      height={FORMATOS.horizontal.altura}
    />
  </>
);
