---
name: editar-video
description: Edita um Reel do começo ao fim na nuvem: baixa o bruto do Google Drive (EDICAO CLAUDE/Video Bruto), transcreve localmente, escolhe os takes, corta silêncios, recorta o sujeito, monta no Remotion no estilo escolhido (limpo, tela dividida, 3D imersivo, vidro, trend, só legenda), confere e entrega em Video Editado. Use quando ela disser "edita meu vídeo", "tem vídeo novo", ou mandar um vídeo.
---

# Editar vídeo — fluxo completo

Ela acompanha pelo celular: a cada etapa, 1 linha de status. Não use Descript. Transcrição é local.

## 0. Preparar
- `bash scripts/checar.sh` (se faltar algo: `bash scripts/setup.sh`).
- Leia `marca/regras.md`.

## 1. Baixar
1. Liste `Video Bruto` pelo conector do Drive (search_files com parentId). Se houver mais de um vídeo novo, pergunte qual (numerado).
2. Crie `projetos/AAAA-MM-DD_nome/` e baixe: `bash scripts/baixar_drive.sh <fileId> projetos/<p>/bruto/<nome>`.
   - Se vier HTML em vez de vídeo, a pasta não está compartilhada por link: peça para ela ativar (ver `instalar-editor` §2.3).
3. Nunca altere o bruto. Trabalhe em cópia.

## 2. Entender
1. `python3 scripts/preparar.py projetos/<p>/bruto/<arquivo> projetos/<p>/prep.mp4` (corrige rotação e HDR do iPhone → SDR 1080x1920; mantém áudio).
2. `python3 scripts/transcrever.py projetos/<p>/prep.mp4 projetos/<p>/transcricao.json "<nomes próprios, marca>"` (faster-whisper small, palavra por palavra).
3. Leia a transcrição inteira. Identifique frases repetidas (ela regrava até acertar).
4. Rode a skill `entrevista-edicao`.

## 3. Montagem (takes e cortes)
1. Monte a lista de trechos `projetos/<p>/trechos.json`: `[["tag", inicio, fim], ...]`, usando a ÚLTIMA tentativa completa de cada frase, na ordem do roteiro/fala. Tags = cena (ex.: "gancho", "explica1", "final").
2. Confira as pontas no áudio (energia) para não comer início/fim de palavra: o script já ajusta.
3. `python3 scripts/cortar.py projetos/<p>` → corta silêncios > 0,25 s, junta, gera `master.mp4`, `voz.wav`, `bounds.json`.
   - Pausa dramática que deve ficar: adicione `"manter_pausa": 0.4` no trecho.
4. Re-transcreva o master (`transcrever.py projetos/<p>/master.mp4 projetos/<p>/palavras.json`), corrija palavras erradas à mão em palavras.json e confira contra a fala: nada repetido, nada cortado. Diga em 1 linha a duração.

## 4. Visual (Remotion)
1. Se o estilo usa recorte (tela dividida, 3D, vidro, fundo trocado): `python3 scripts/recorte.py projetos/<p>` (RVM → máscaras, rosto rastreado, quadros recortados em `remotion/public/cut/`).
2. `python3 scripts/dados_remotion.py projetos/<p>` gera `remotion/src/dados.ts` (palavras, 1 destaque por frase, rosto). Para escolher os destaques, crie `projetos/<p>/destaques.json` com as palavras.
3. Escreva `projetos/<p>/plano.json` (modelo comentado em `remotion/src/plano.json`; rode de novo `dados_remotion.py` para copiá-lo): cartões por tempo (tipos em `remotion/src/Cartoes.tsx`: titulo, digitando, barras, lista, sequencia, pilulas, comparar, icone; `junto` empilha 2 cartões; `orbita` = palavras do 3D). Regras:
   - Gancho: título grande em até 0,3 s; primeira mudança visual (punch-in) até 3 s.
   - Troca de cartão a cada 3–4 s no trecho explicativo; nenhum cartão vazio.
   - Zoom 100%→108% alternando a cada ~2 s no plano falado.
   - Legenda: palavra por palavra, máx. 3 palavras, nunca sobre o rosto, dentro da zona segura (250 px topo / 350 px base).
   - Uma cor de destaque por frase (cor da marca). Nada de texto que ela não falou, salvo "exemplo ilustrativo".
   - Trend: estilo "trend" (só cortes no ritmo + zooms, sem cartões, legenda opcional).
4. Prévia rápida antes do render: `bash scripts/previa.sh <Estilo>` → mosaico de quadros. Olhe a imagem e corrija: texto cortado, legenda no rosto/mãos, cartão vazio, elementos na zona segura.
5. Render: `bash scripts/render.sh <Estilo> projetos/<p>` (Composições: Limpo, Dividido, Imersivo3D, Vidro, Trend, SoLegenda).

## 5. Áudio
`python3 scripts/audio.py projetos/<p> [--sfx]` → voz a -14 LUFS, efeitos curtos baixos nas trocas (se pediu), sem música (ela coloca no Instagram se quiser).

## 6. Conferir e entregar
1. `bash scripts/finalizar.sh projetos/<p> <Composicao> <nome_saida>` → MP4 final, checagem (1080x1920, 30 fps, -14 LUFS), mosaico (0,1,2,3 s + cada cena) e prévia leve para o Drive.
2. Olhe o mosaico. Se algo falhar, corrija e renderize de novo.
3. Entrega (o conector do Drive só aceita ~3 MB por envio):
   - Mande o MP4 final em qualidade máxima e o mosaico **aqui no chat** (ela baixa no celular e posta). Este é o arquivo oficial.
   - Em `Video Editado`, suba: `<nome>_previa_drive.mp4` (prévia leve, ≤ 3 MB), `<nome>_mosaico_drive.jpg` e a legenda do post como Google Doc (create_file com textContent).
   - Se algum envio passar do limite, não insista: avise em 1 linha e siga.
   - Se pedir capa: composição `Capa` (título dentro do corte 1:1 da grade).
4. Registre em `marca/regras.md` › Histórico e em `projetos/<p>/briefing.md`. Commit + push (sem vídeos).
5. Pergunte: "Quer ajustar algo? (ex.: legenda maior, mais cortes, outra cor)". Aprenda: salve o que ela gostou/não gostou em Preferências.
