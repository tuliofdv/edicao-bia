# Editor de Reels com Claude (nuvem)

Kit para o Claude Code editar Reels sozinho, na nuvem e pelo celular: baixa o vídeo do Google Drive, transcreve, escolhe os melhores takes, corta silêncios, faz legenda palavra por palavra, cartões, 3D, vidro e capa, confere e entrega.

## Como usar (celular ou computador)
1. Abra **claude.ai/code** › nova sessão › selecione este repositório.
2. Primeira vez: escreva **"instala o editor"**. Ele configura tudo e faz uma entrevista rápida sobre a sua marca.
3. Para editar: suba o vídeo em **Google Drive › EDICAO CLAUDE › Video Bruto** e escreva **"edita meu vídeo"**.
   Ele faz 1 ou 2 perguntas (tipo de vídeo, estilo, fundo, legenda), edita e entrega:
   - o vídeo final em qualidade máxima **no chat** (baixe e poste);
   - uma prévia leve, o mosaico de conferência e a legenda do post em **EDICAO CLAUDE › Video Editado**.

## Estilos disponíveis
| Estilo | Para quê |
|---|---|
| Limpo | Só você, plano cheio, zooms e legenda |
| Dividido | Explicação em cima (3D), você embaixo |
| Vidro | Cartões de vidro sobre o ambiente desfocado |
| Imersivo3D | Palavras girando em volta de você, legenda atrás |
| Trend | Replica uma trend de referência: cortes no ritmo, textos e zooms (música você põe no Instagram) |
| SoLegenda | Vídeo original + legenda |
| Capa | Capa 1080x1920 com título no corte da grade |

## O que tem aqui
- `CLAUDE.md`: instruções que o Claude lê sempre
- `marca/regras.md`: regras e preferências da sua marca (o Claude preenche e vai aprendendo)
- `.claude/skills/`: `instalar-editor`, `entrevista-edicao`, `editar-video`, `analisar-trend`
- `.claude/settings.json`: instala os plugins **Motion Video Director** (github.com/mattypark/Motion-graphics-skill) e **Remotion** (github.com/remotion-dev/claude-code-plugin)
- `scripts/`: instalação, Drive, transcrição local (faster-whisper), cortes, recorte do sujeito (RobustVideoMatting), áudio a -14 LUFS, render e conferência
- `remotion/`: projeto de vídeo (estilos, cartões, capa); `remotion/src/plano.json` traz um exemplo completo

## Limites conhecidos
- O conector do Drive baixa até 10 MB e envia até ~3 MB. Por isso a pasta **Video Bruto** precisa estar compartilhada como "Qualquer pessoa com o link (Leitor)" e o vídeo final chega pelo chat.
- A nuvem apaga os arquivos ao fim da sessão: regras e briefings são salvos neste repositório (commit), e os vídeos ficam no Drive.
