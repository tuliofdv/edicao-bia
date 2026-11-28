"""uso: preparar.py <bruto> <saida.mp4>  — gira, converte HDR(HLG/PQ)->SDR e deixa 1080x1920 30fps."""
import subprocess, sys, json
src, out = sys.argv[1], sys.argv[2]
info = json.loads(subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height,color_transfer', '-of', 'json', src], capture_output=True, text=True).stdout)['streams'][0]
hdr = info.get('color_transfer') in ('arib-std-b67', 'smpte2084')
sc = "scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920"
vf = sc + (",zscale=t=linear:npl=100,format=gbrpf32le,zscale=p=bt709,tonemap=hable:desat=0,zscale=t=bt709:m=bt709:r=tv" if hdr else "") + ",fps=30,format=yuv420p"
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', src, '-map', '0:v:0', '-map', '0:a:0', '-vf', vf, '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '16', '-c:a', 'aac', '-b:a', '192k', out], check=True)
print('ok', out, 'HDR' if hdr else 'SDR')
