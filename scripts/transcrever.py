"""uso: transcrever.py <video_ou_audio> <saida.json> ["dica de vocabulário"]  — faster-whisper small, local, palavra por palavra.
A dica (ex.: "A IA, Claude, nome da marca") melhora nomes próprios."""
import sys, json, subprocess, os, tempfile
os.environ.setdefault('HF_HUB_DISABLE_XET', '1')
import soundfile as sf
from faster_whisper import WhisperModel
src, out = sys.argv[1], sys.argv[2]
wav = tempfile.mktemp(suffix='.wav')
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', src, '-ac', '1', '-ar', '16000', wav], check=True)
a, _ = sf.read(wav, dtype='float32')
m = WhisperModel('small', device='cpu', compute_type='int8', cpu_threads=3)
segs, _ = m.transcribe(a, language='pt', word_timestamps=True, vad_filter=True, condition_on_previous_text=False, temperature=0, initial_prompt=(sys.argv[3] if len(sys.argv) > 3 else None))
W = [[round(w.start, 2), round(w.end, 2), w.word.strip()] for s in segs for w in s.words]
json.dump(W, open(out, 'w'), ensure_ascii=False)
print(' '.join(f"{w[2]}[{w[0]:.1f}]" for w in W))
