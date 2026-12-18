/**
 * Manifesto de áudio (ElevenLabs). Cada fala registra arquivo, texto e voz, para poder ser regerada.
 * Arquivos ficam em public/audio/. Gerar via MCP do ElevenLabs (creative_generate_speech) e baixar
 * o link gerado (host elevenlabsusercontent.com) para public/audio/<id>.mp3.
 */
import lucioOlaPalavras from "./lucio_ola.palavras.json";
import parte1Bloco01Palavras from "./parte1_bloco01.palavras.json";
import parte1Bloco02Palavras from "./parte1_bloco02.palavras.json";
import parte1Bloco03Palavras from "./parte1_bloco03.palavras.json";
import parte1Bloco04Palavras from "./parte1_bloco04.palavras.json";
import parte1Bloco05Palavras from "./parte1_bloco05.palavras.json";
import parte1Bloco06Palavras from "./parte1_bloco06.palavras.json";

/** Timestamp de palavra retornado pelo ElevenLabs (segundos, relativos ao início do áudio). */
export type Palavra = { texto: string; inicio: number; fim: number };

export type Fala = {
  arquivo: string; // relativo a public/
  palavras: Palavra[]; // timestamps (salvos de creative_get_flow_run_status → media[].words)
  texto: string; // texto exato enviado ao ElevenLabs (com tags de direção, se houver)
  vozId: string; // voice_id do ElevenLabs
  modelo: string;
};

/** Voz OFICIAL do Lúcio (aprovada): "Zel - Hero", pt-BR jovem e expressiva. Modelo eleven_v4, tom [cheerful]. */
export const VOZ_LUCIO = "O4zHchxaTYyyLhoM3tNt";
export const MODELO_VOZ = "eleven_v4";
export const TOM_LUCIO = "[cheerful]";

export const FALAS = {
  lucioOla: {
    arquivo: "audio/lucio_ola.mp3",
    palavras: lucioOlaPalavras,
    texto: "[cheerful] Oi! Eu sou o Lúcio, da Copel. Hoje eu vou te mostrar os números do projeto!",
    vozId: VOZ_LUCIO,
    modelo: "eleven_v4",
  },
  parte1Bloco01: {
    arquivo: "audio/parte1_bloco01.mp3",
    palavras: parte1Bloco01Palavras,
    texto: "[cheerful] Todo protocolo começa aqui, na Análise técnica. Se tiver todas as informações, o Elaborador resolve sozinho!",
    vozId: VOZ_LUCIO,
    modelo: "eleven_v4",
  },
  parte1Bloco02: {
    arquivo: "audio/parte1_bloco02.mp3",
    palavras: parte1Bloco02Palavras,
    texto: "[cheerful] Faltou informação? Então ele vai pro BackOffice. O BackOffice liga pro cliente e busca as coordenadas.",
    vozId: VOZ_LUCIO,
    modelo: "eleven_v4",
  },
  parte1Bloco04: {
    arquivo: "audio/parte1_bloco04.mp3",
    palavras: parte1Bloco04Palavras,
    texto: "[cheerful] De volta ao escritório: Fábrica de projetos! Aqui o projeto é montado.",
    vozId: VOZ_LUCIO,
    modelo: "eleven_v4",
  },
  parte1Bloco05: {
    arquivo: "audio/parte1_bloco05.mp3",
    palavras: parte1Bloco05Palavras,
    texto: "[cheerful] E quando o projeto pede obra na rede? Entra o PO: implantação de religador, regulador de tensão e chave SF6.",
    vozId: VOZ_LUCIO,
    modelo: "eleven_v4",
  },
  parte1Bloco03: {
    arquivo: "audio/parte1_bloco03.mp3",
    palavras: parte1Bloco03Palavras,
    texto: "[cheerful] Ainda faltou? Bora pra campo! O projetista vai até o local e levanta as coordenadas.",
    vozId: VOZ_LUCIO,
    modelo: "eleven_v4",
  },
  parte1Bloco06: {
    arquivo: "audio/parte1_bloco06.mp3",
    palavras: parte1Bloco06Palavras,
    texto: "[cheerful] E nas melhorias de BT? Onde a rede precisa trocar o transformador, o projeto também passa por aqui!",
    vozId: VOZ_LUCIO,
    modelo: "eleven_v4",
  },
} satisfies Record<string, Fala>;

/**
 * Frame da composição em que uma palavra começa. Usado para sincronizar eventos à fala
 * (ex.: contador aparece quando o personagem diz "números").
 */
export const quadroDaPalavra = (fala: Fala, palavra: string, inicioFala: number, fps: number, ocorrencia = 0): number => {
  const normal = (t: string) => t.toLowerCase().replace(/[^\p{L}\p{N}]/gu, "");
  const achadas = fala.palavras.filter((p) => normal(p.texto) === normal(palavra));
  const alvo = achadas[ocorrencia];
  if (!alvo) throw new Error(`Palavra "${palavra}" não encontrada em ${fala.arquivo}`);
  return inicioFala + Math.round(alvo.inicio * fps);
};
