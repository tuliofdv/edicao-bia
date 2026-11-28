"""Lê marca/regras.md e gera remotion/src/brand.ts (cor, fundo, fontes, @, CTA)."""
import re, os
R = os.path.join(os.path.dirname(__file__), '..'); t = open(f'{R}/marca/regras.md').read()
def g(label, default):
    m = re.search(r'- ' + re.escape(label) + r'[^:]*:\s*(.+)', t)
    v = m.group(1).strip() if m else ''
    return default if (not v or 'PREENCHER' in v) else v
hexv = lambda s, d: (re.search(r'#[0-9A-Fa-f]{6}', s) or [d])[0]
acc = hexv(g('Cor de destaque', ''), '#5EC8FF'); bg = hexv(g('Cor de fundo', ''), '#05080F')
handle = g('@ do Instagram', '@seuperfil'); cta = g('CTA padrão', 'Salve para ver depois')
fonte = g('Fonte do texto', 'Chivo').split('(')[0].strip() or 'Chivo'
mono = g('Fonte de rótulos', 'Chivo Mono').split('(')[0].strip() or 'Chivo Mono'
emoji = g('Emoji nas artes', 'não')
open(f'{R}/remotion/src/brand.ts', 'w').write(f'''// gerado por scripts/brand.py a partir de marca/regras.md
export const ACC = "{acc}";
export const BG = "{bg}";
export const INK = "#F2F6FA";
export const FONT = "{fonte}";
export const MONO = "{mono}";
export const HANDLE = "{handle}";
export const CTA_TEXT = "{cta}";
export const EMOJI = {str(emoji.lower().startswith('s')).lower()};
''')
print('brand.ts ok:', acc, bg, fonte, handle)
