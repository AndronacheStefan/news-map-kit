"""Word timestamps for the voice track.
Usage: py -3 tools/align.py public/voice/take.mp3 src/episodes/<date>.words.json
Then fix misheard names in the JSON (Kiev -> Kyiv, etc.) and merge stray punctuation tokens: see clean_words.py.
Audio is decoded with ffmpeg into numpy (faster-whisper's own decoder can fail on some MP3s)."""
import json
import subprocess
import sys

import numpy as np
from faster_whisper import WhisperModel

audio, out = sys.argv[1], sys.argv[2]
model = WhisperModel('small.en', device='cpu', compute_type='int8')
pcm = subprocess.run(['ffmpeg', '-v', 'error', '-i', audio, '-f', 's16le', '-ac', '1', '-ar', '16000', '-'], capture_output=True).stdout
arr = np.frombuffer(pcm, np.int16).astype(np.float32) / 32768
segs, _ = model.transcribe(arr, word_timestamps=True, beam_size=5, vad_filter=False)
words = [{'text': w.word.strip(), 'start': round(w.start, 2), 'end': round(w.end, 2)} for s in segs for w in s.words]
json.dump(words, open(out, 'w', encoding='utf-8'), indent=0)
print(len(words), 'words, last end', words[-1]['end'])
print(' '.join(f"{w['text']}@{w['start']}" for w in words))
