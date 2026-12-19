"""Word-level transcripts of the reference videos with faster-whisper (local, free).
usage: py -3 ref_transcribe.py <dir>"""
import sys, os, json
from faster_whisper import WhisperModel

d = sys.argv[1]
model = WhisperModel('small.en', device='cpu', compute_type='int8')
for name in sorted(f for f in os.listdir(d) if f.endswith('.mp4')):
    out = os.path.join(d, name[:-4] + '-words.json')
    if os.path.exists(out):
        continue
    import subprocess, numpy as np
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', os.path.join(d, name), '-ac', '1', '-ar', '16000', '-f', 's16le', '-'],
                         capture_output=True, check=True).stdout
    audio = np.frombuffer(raw, np.int16).astype(np.float32) / 32768
    segs, _ = model.transcribe(audio, word_timestamps=True, vad_filter=False)
    words, lines = [], []
    for s in segs:
        lines.append(f'[{s.start:6.2f}-{s.end:6.2f}] {s.text.strip()}')
        for w in s.words:
            words.append({'w': w.word.strip(), 's': round(w.start, 2), 'e': round(w.end, 2)})
    json.dump(words, open(out, 'w'), indent=0)
    open(os.path.join(d, name[:-4] + '-transcript.txt'), 'w', encoding='utf-8').write('\n'.join(lines))
    print(name, len(words), 'words')
