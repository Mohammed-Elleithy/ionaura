#!/bin/sh
# Sets up the film voice (tools/voice2.py), the listening check and the music (tools/score2.py) in a fresh container (25 Dec 2026).
# Usage: sh tools/voice_setup.sh   (about 600 MB of downloads; everything goes to /tmp)
set -e
pip install -q --break-system-packages sherpa-onnx soundfile scipy
pip install -q --break-system-packages --no-deps tinysoundfont
G=https://github.com/k2-fsa/sherpa-onnx/releases/download
mkdir -p /tmp/tts /tmp/asr /tmp/mus
cd /tmp/tts
[ -d sherpa-onnx-pocket-tts-int8-2026-01-26 ] || { curl -sL -o p.tar.bz2 $G/tts-models/sherpa-onnx-pocket-tts-int8-2026-01-26.tar.bz2 && tar xjf p.tar.bz2 && rm p.tar.bz2; }
[ -d kokoro-multi-lang-v1_0 ] || { curl -sL -o k.tar.bz2 $G/tts-models/kokoro-multi-lang-v1_0.tar.bz2 && tar xjf k.tar.bz2 && rm k.tar.bz2; }
cd /tmp/asr
[ -d sherpa-onnx-whisper-base.en ] || { curl -sL -o w.tar.bz2 $G/asr-models/sherpa-onnx-whisper-base.en.tar.bz2 && tar xjf w.tar.bz2 && rm w.tar.bz2; }
cat > /tmp/asr/asr.py <<'PY'
import numpy as np,sherpa_onnx as so
D='/tmp/asr/sherpa-onnx-whisper-base.en/';_r=None
def hear(a,sr=24000):
    global _r
    if _r is None:_r=so.OfflineRecognizer.from_whisper(encoder=D+'base.en-encoder.int8.onnx',decoder=D+'base.en-decoder.int8.onnx',tokens=D+'base.en-tokens.txt',language='en',task='transcribe',num_threads=2)
    s=_r.create_stream();s.accept_waveform(sr,np.asarray(a,np.float32));_r.decode_stream(s);return s.result.text.strip()
PY
# the example of the voice: Kokoro af_heart (speaker 3), computer-made
[ -f /tmp/tts/v_af_heart.wav ] || python3 - <<'PY'
import sherpa_onnx as so,soundfile as sf,numpy as np
D='/tmp/tts/kokoro-multi-lang-v1_0/'
t=so.OfflineTts(so.OfflineTtsConfig(model=so.OfflineTtsModelConfig(kokoro=so.OfflineTtsKokoroModelConfig(model=D+'model.onnx',voices=D+'voices.bin',tokens=D+'tokens.txt',data_dir=D+'espeak-ng-data',lexicon=D+'lexicon-us-en.txt'),num_threads=2)))
r=t.generate("Look closely at a single drop of water. Inside it are more tiny particles than there are stars in our galaxy. Each one is far too small to see, yet we can count them, weigh them, and predict exactly how they will change. Today we will learn how scientists do that.",sid=3,speed=0.95)
sf.write('/tmp/tts/v_af_heart.wav',np.array(r.samples,np.float32),r.sample_rate)
PY
# the sound font for the music: FluidR3 GM (MIT), from the Debian package
if [ ! -f /tmp/mus/sf_urish.sf2 ]; then cd /tmp/mus && apt-get update -qq && apt-get download fluid-soundfont-gm && dpkg-deb -x fluid-soundfont-gm*.deb x && cp "$(find x -name '*GM*.sf2' | head -1)" sf_urish.sf2 && rm -rf x fluid-soundfont-gm*.deb; fi
echo "voice, listening check and music are ready"
