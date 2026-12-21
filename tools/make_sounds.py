"""Synthesizes the original BrainRush sound effects (no samples, no third-party audio). Run: python3 tools/make_sounds.py"""
import math, struct, wave, os
SR = 22050
OUT = os.path.join(os.path.dirname(__file__), '..', 'assets', 'sounds')

def tone(freq, dur, vol=0.5, attack=0.005, decay=6.0, harmonics=((1, 1.0), (2, 0.35), (3, 0.12))):
    n = int(SR * dur); out = []
    for i in range(n):
        t = i / SR
        env = min(1.0, t / attack) * math.exp(-decay * t)
        s = sum(a * math.sin(2 * math.pi * freq * h * t) for h, a in harmonics)
        out.append(vol * env * s / sum(a for _, a in harmonics))
    return out

def mix(parts, total):
    buf = [0.0] * int(SR * total)
    for start, samples in parts:
        o = int(SR * start)
        for i, v in enumerate(samples):
            if o + i < len(buf): buf[o + i] += v
    peak = max(1e-9, max(abs(v) for v in buf))
    return [v / peak * 0.8 for v in buf]

def save(name, samples):
    with wave.open(os.path.join(OUT, name + '.wav'), 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes(b''.join(struct.pack('<h', int(max(-1, min(1, v)) * 32767)) for v in samples))

N = {'C5': 523.25, 'E5': 659.25, 'G5': 783.99, 'C6': 1046.5, 'A4': 440.0, 'G3': 196.0, 'E3': 164.81, 'D5': 587.33, 'B5': 987.77}
save('correct', mix([(0, tone(N['E5'], 0.25)), (0.09, tone(N['G5'], 0.35))], 0.5))
save('wrong', mix([(0, tone(N['G3'], 0.3, decay=7, harmonics=((1, 1.0), (2, 0.2)))), (0.12, tone(N['E3'], 0.4, decay=6, harmonics=((1, 1.0), (2, 0.2))))], 0.55))
save('combo', mix([(0, tone(N['C5'], 0.2)), (0.07, tone(N['E5'], 0.2)), (0.14, tone(N['G5'], 0.2)), (0.21, tone(N['C6'], 0.4))], 0.65))
save('levelup', mix([(i * 0.11, tone(f, 0.45, decay=4)) for i, f in enumerate([N['C5'], N['E5'], N['G5'], N['C6'], N['E5'] * 2])], 1.1))
save('tap', mix([(0, tone(N['A4'] * 2, 0.06, vol=0.4, decay=40))], 0.08))
print('ok', os.listdir(OUT))
