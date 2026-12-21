import { loadFont } from "@remotion/fonts";
import { Composition, staticFile } from "remotion";
import { DEMO_DURACAO, DemoLucio } from "./cenas/DemoLucio";
import { FONTE, FORMATOS, VIDEO } from "./estilo/tema";
import { PREVIEW_DURACAO, PreviewPreset } from "./cenas/PreviewPresets";
import { PACK_DURACAO, PackPoses } from "./cenas/PackPoses";
import { BLOCO04_DURACAO, Bloco04 } from "./cenas/parte1/Bloco04";
import { BLOCO01_DURACAO, Bloco01 } from "./cenas/parte1/Bloco01";
import { TESTE_DURACAO, TesteAnimacoes } from "./cenas/TesteAnimacoes";
import { BLOCO02_DURACAO, Bloco02 } from "./cenas/parte1/Bloco02";
import { BLOCO05_DURACAO, Bloco05 } from "./cenas/parte1/Bloco05";
import { BLOCO06_DURACAO, Bloco06 } from "./cenas/parte1/Bloco06";
import { BLOCO03_DURACAO, Bloco03 } from "./cenas/parte1/Bloco03";
import { CHAVES_DURACAO, CicloAndarChaves, CicloAndarPreview, PREVIEW_ANDAR } from "./cenas/CicloAndar";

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
      {/* Presets de cenário (padrão): urbano, rural, escritório */}
    {(["urbano", "rural", "escritorio"] as const).map((preset) => (
      <Composition
        key={preset}
        id={`Preset-${preset}`}
        component={PreviewPreset}
        defaultProps={{ preset }}
        durationInFrames={PREVIEW_DURACAO}
        fps={VIDEO.fps}
        width={VIDEO.largura}
        height={VIDEO.altura}
      />
    ))}
    <Composition id="Parte1-Bloco06" component={Bloco06} defaultProps={{ rascunho: false }} durationInFrames={BLOCO06_DURACAO} fps={VIDEO.fps} width={VIDEO.largura} height={VIDEO.altura} />
    <Composition id="Parte1-Bloco03" component={Bloco03} defaultProps={{ rascunho: false }} durationInFrames={BLOCO03_DURACAO} fps={VIDEO.fps} width={VIDEO.largura} height={VIDEO.altura} />
    <Composition id="PackPoses" component={PackPoses} durationInFrames={PACK_DURACAO} fps={VIDEO.fps} width={900} height={1200} />
    <Composition id="AndarChavesLateral" component={CicloAndarChaves} defaultProps={{ vista: "lateral" as const }} durationInFrames={CHAVES_DURACAO} fps={VIDEO.fps} width={700} height={900} />
    <Composition id="AndarChaves34" component={CicloAndarChaves} defaultProps={{ vista: "tres_quartos" as const }} durationInFrames={CHAVES_DURACAO} fps={VIDEO.fps} width={700} height={900} />
    <Composition id="AndarPreview" component={CicloAndarPreview} durationInFrames={PREVIEW_ANDAR} fps={VIDEO.fps} width={VIDEO.largura} height={VIDEO.altura} />
    <Composition id="Parte1-Bloco04" component={Bloco04} defaultProps={{ rascunho: false }} durationInFrames={BLOCO04_DURACAO} fps={VIDEO.fps} width={VIDEO.largura} height={VIDEO.altura} />
    <Composition id="Parte1-Bloco01" component={Bloco01} durationInFrames={BLOCO01_DURACAO} fps={VIDEO.fps} width={VIDEO.largura} height={VIDEO.altura} />
    <Composition id="TesteAnimacoes" component={TesteAnimacoes} durationInFrames={TESTE_DURACAO} fps={VIDEO.fps} width={VIDEO.largura} height={VIDEO.altura} />
    {/* Parte 1 "Como é hoje" */}
    <Composition id="Parte1-Bloco02" component={Bloco02} defaultProps={{ rascunho: false }} durationInFrames={BLOCO02_DURACAO} fps={VIDEO.fps} width={VIDEO.largura} height={VIDEO.altura} />
    <Composition id="Parte1-Bloco02-rascunho" component={Bloco02} defaultProps={{ rascunho: true }} durationInFrames={BLOCO02_DURACAO} fps={VIDEO.fps} width={VIDEO.largura} height={VIDEO.altura} />
    <Composition id="Parte1-Bloco05" component={Bloco05} defaultProps={{ rascunho: false }} durationInFrames={BLOCO05_DURACAO} fps={VIDEO.fps} width={VIDEO.largura} height={VIDEO.altura} />
    <Composition id="Parte1-Bloco05-rascunho" component={Bloco05} defaultProps={{ rascunho: true }} durationInFrames={BLOCO05_DURACAO} fps={VIDEO.fps} width={VIDEO.largura} height={VIDEO.altura} />
      <Composition id="Parte1-Bloco01-H" component={Bloco01} durationInFrames={BLOCO01_DURACAO} fps={VIDEO.fps} width={FORMATOS.horizontal.largura} height={FORMATOS.horizontal.altura} />
    <Composition id="Parte1-Bloco02-H" component={Bloco02} defaultProps={{ rascunho: false }} durationInFrames={BLOCO02_DURACAO} fps={VIDEO.fps} width={FORMATOS.horizontal.largura} height={FORMATOS.horizontal.altura} />
    <Composition id="Parte1-Bloco03-H" component={Bloco03} defaultProps={{ rascunho: false }} durationInFrames={BLOCO03_DURACAO} fps={VIDEO.fps} width={FORMATOS.horizontal.largura} height={FORMATOS.horizontal.altura} />
    <Composition id="Parte1-Bloco04-H" component={Bloco04} defaultProps={{ rascunho: false }} durationInFrames={BLOCO04_DURACAO} fps={VIDEO.fps} width={FORMATOS.horizontal.largura} height={FORMATOS.horizontal.altura} />
    <Composition id="Parte1-Bloco05-H" component={Bloco05} defaultProps={{ rascunho: false }} durationInFrames={BLOCO05_DURACAO} fps={VIDEO.fps} width={FORMATOS.horizontal.largura} height={FORMATOS.horizontal.altura} />
    <Composition id="Parte1-Bloco06-H" component={Bloco06} defaultProps={{ rascunho: false }} durationInFrames={BLOCO06_DURACAO} fps={VIDEO.fps} width={FORMATOS.horizontal.largura} height={FORMATOS.horizontal.altura} />
  </>
);
