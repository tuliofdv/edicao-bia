---
name: instalar-editor
description: Instala e configura o editor de Reels na nuvem na primeira vez (ferramentas, rede do ambiente, pastas do Google Drive, entrevista da marca). Use quando ela disser "instala", "configura", "primeira vez", ou quando marca/regras.md tiver campos PREENCHER.
---

# Instalar o editor (primeira vez) — faça tudo sozinho, pergunte só o essencial

Ela está no celular. Mensagens curtas. Execute, não explique código.

## 1. Ferramentas (5 min)
1. `bash scripts/setup.sh` (ffmpeg, Python: faster-whisper/onnxruntime/opencv/scipy/soundfile, Node deps do Remotion, modelo de recorte RVM, fontes).
2. Se algum download for bloqueado pela rede, use as ferramentas de ambiente da nuvem (get_environment e depois update_environment) para liberar exatamente:
   `drive.usercontent.google.com`, `drive.google.com`, `huggingface.co`, `us.aws.cdn.hf.co`, `cdn-lfs.huggingface.co`, `cas-bridge.xethub.hf.co`.
   Ela vai ver um pedido de aprovação: diga em 1 linha que é para baixar os vídeos do Drive e o modelo de transcrição.
3. Salve o setup no ambiente (setup script = conteúdo de `scripts/setup.sh` rodado a partir da pasta do repo) para as próximas sessões já começarem prontas.
4. `bash scripts/checar.sh` deve mostrar tudo OK.

## 2. Google Drive
1. Procure a pasta `EDICAO CLAUDE` no Drive dela (conector Google Drive). Se não existir, crie: `EDICAO CLAUDE`, e dentro `Video Bruto`, `Referencias` e `Video Editado`.
2. Anote os IDs em `marca/regras.md` (seção Drive).
3. Peça a ela UMA vez (o conector só baixa até 10 MB; vídeos de celular são maiores):
   "No app do Drive: abra EDICAO CLAUDE › toque nos 3 pontinhos de **Video Bruto** › Compartilhar › Acesso geral › **Qualquer pessoa com o link** (Leitor). Faça o mesmo com **Referencias**. Me avise quando fizer."
   Se ela autorizar, você pode tentar ativar pelo conector (share_file com anyoneWithLink); se for bloqueado, peça para ela fazer.
4. Teste: crie um Google Doc "teste" em Video Editado (create_file com textContent) e avise que pode apagar.
5. Explique a ela em 1 linha: o vídeo final chega pelo chat (qualidade máxima); no Drive vai uma prévia leve + mosaico + legenda, porque o conector aceita só ~3 MB por envio.

## 3. Entrevista da marca (máximo 8 perguntas, com opções numeradas)
Uma mensagem por bloco, aceite respostas curtas. Pergunte:
1. Nome da marca/pessoa e @ do Instagram.
2. Nicho e público (1 frase).
3. Tom: 1 leve/divertido · 2 didático · 3 sério/profissional · 4 inspirador.
4. Cor de destaque: mande o hex ou descreva (ex.: "rosa vibrante"); você sugere 2 opções em hex.
5. Fontes: 1 usar padrão (Chivo) · 2 mais elegante (serifa) · 3 mais divertida · 4 já tenho (nome).
6. Emoji na arte? 1 sim · 2 não. Palavras que nunca usa?
7. CTA padrão do fim (ex.: "Salve para ver depois", "Me segue para mais").
8. Duração que costuma postar: 1 até 15 s · 2 15–30 s · 3 30–60 s · 4 varia.
Preencha `marca/regras.md`, gere `remotion/src/brand.ts` (`python3 scripts/brand.py`), faça commit e push: "configura marca".

## 4. Teste de ponta a ponta
Se já houver um vídeo em Video Bruto, ofereça editar um trecho de 10 s no estilo "limpo" para validar. Se não houver, peça para ela subir qualquer vídeo curto.

## 5. Fechamento (curto)
Diga: "Pronto. Para editar: suba o vídeo em EDICAO CLAUDE › Video Bruto e me escreva *edita meu vídeo*." + liste o que ficou configurado.
