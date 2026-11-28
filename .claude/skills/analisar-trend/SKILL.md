---
name: analisar-trend
description: Assiste a um vídeo de referência (trend do Instagram/TikTok) e monta a "receita" para replicar o estilo com os vídeos da Bia: duração, número e ritmo dos cortes, batidas, textos na tela, transições, zooms, enquadramentos. Use quando ela disser "quero fazer essa trend", "igual a esse vídeo", ou mandar uma referência.
---

# Analisar e replicar uma trend

Fale simples, sem termos técnicos. Nunca invente o que não viu no vídeo: se algo não ficou claro, pergunte.

## 1. Pegar a referência
- Peça para ela salvar o vídeo da trend no celular (no Instagram: ⋯ › Salvar/baixar; se não der, gravar a tela) e subir em **EDICAO CLAUDE › Referencias** no Drive.
- Baixe como os brutos: `bash scripts/baixar_drive.sh <fileId> projetos/<p>/referencia.mp4` (a pasta Referencias também precisa estar compartilhada por link; se vier erro, passe o passo a passo para ela).
- Links do Instagram/TikTok não abrem daqui da nuvem: sempre peça o arquivo.

## 2. Assistir
1. `python3 scripts/analisar_referencia.py projetos/<p>/referencia.mp4 projetos/<p>/ref` → duração, cortes, duração de cada plano, BPM e batidas, folhas de quadros (2 por segundo) e um quadro de cada corte.
2. **Olhe todas as folhas e quadros** (Read nas imagens). Anote:
   - estrutura (gancho, meio, final) e em que segundo cada parte começa;
   - textos na tela: o que dizem, posição, tamanho, cor, como entram;
   - tipo de plano (rosto, paisagem, detalhe), zooms, velocidade (câmera lenta/rápida), transições;
   - se os cortes caem nas batidas (compare `cortes_s` com `batidas_s`).
3. Transcreva se houver fala: `python3 scripts/transcrever.py projetos/<p>/referencia.mp4 projetos/<p>/ref/fala.json`.

## 3. Receita (mostre para ela em até 6 linhas)
Exemplo: "Trend de 12 s, 9 cortes (~1,3 s cada) no ritmo da música (~120 BPM). Abre com texto grande no topo 'POV: …', depois só paisagens com zoom lento, termina em você olhando pra câmera. Texto branco, fonte simples, centralizado."
Salve em `projetos/<p>/receita.md`.

## 4. Mini questionário (até 5 perguntas, opções numeradas)
1. Quais vídeos seus usar? (liste os arquivos da Video Bruto numerados)
2. Texto da tela: 1 igual à trend · 2 adaptado (me diga) · 3 sem texto
3. Ritmo: 1 igual (cortes na batida) · 2 mais lento · 3 mais rápido
4. Legenda da sua fala (se houver): 1 sim · 2 não
5. Música: você escolhe o mesmo áudio no Instagram ao postar? 1 sim · 2 sem música
Use os textos exatamente como ela aprovar.

## 5. Replicar
- Monte os trechos (`trechos.json`) com a duração de cada plano igual à da referência (ou ajustada ao ritmo pedido) e os cortes nas batidas.
- Use o estilo `Trend` do Remotion (`"ritmo"` = duração média do plano; `"titulo"` = texto da tela aprovado) ou outro estilo se a trend pedir cartões.
- Siga a skill `editar-video` a partir da etapa 4 (visual), conferência e entrega.
- Não coloque a música da trend no arquivo (direitos autorais): exporte sem música e lembre a Bia de escolher o mesmo áudio ao postar.
