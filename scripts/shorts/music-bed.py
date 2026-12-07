#!/usr/bin/env python3
"""릴스용 짧은 배경음(직접 합성, 저작권 걱정 없음) (2026-12-03).

인스타 릴스는 무음 영상을 덜 퍼뜨리고, 소리를 켠 사람은 무음이면 바로 넘긴다.
그래서 9초 안팎의 밝은 5음계 뜯는 소리 + 부드러운 킥을 만든다. 같은 seed는 늘 같은 소리.

  python3 scripts/shorts/music-bed.py out.wav --seconds 9.5 --seed 3
"""
import argparse
import wave

import numpy as np

SR = 44100
# C 장조 5음계 (C D E G A), 두 옥타브
SCALE = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 587.33, 659.25, 783.99, 880.0]
CHORDS = [[0, 2, 4], [4, 6, 8], [3, 5, 7], [1, 3, 6]]  # SCALE 인덱스 (C·Am·G·Dm 느낌)


def pluck(freq: float, dur: float, vol: float) -> np.ndarray:
    t = np.arange(int(SR * dur)) / SR
    env = np.exp(-t * 6.0) * np.minimum(1, t * 400)
    tone = np.sin(2 * np.pi * freq * t) + 0.35 * np.sin(4 * np.pi * freq * t) + 0.12 * np.sin(6 * np.pi * freq * t)
    return vol * env * tone


def pad(freqs, dur: float, vol: float) -> np.ndarray:
    t = np.arange(int(SR * dur)) / SR
    env = np.minimum(1, t / 0.4) * np.minimum(1, (dur - t) / 0.4)
    return vol * env * sum(np.sin(2 * np.pi * f / 2 * t) for f in freqs) / len(freqs)


def kick(vol: float) -> np.ndarray:
    t = np.arange(int(SR * 0.25)) / SR
    f = 110 * np.exp(-t * 18) + 45
    return vol * np.exp(-t * 14) * np.sin(2 * np.pi * np.cumsum(f) / SR)


def add(mix: np.ndarray, start: int, sig: np.ndarray) -> None:
    if start >= len(mix):
        return
    seg = sig[: len(mix) - start]
    mix[start:start + len(seg)] += seg


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("out")
    ap.add_argument("--seconds", type=float, default=9.5)
    ap.add_argument("--seed", type=int, default=1)
    ap.add_argument("--bpm", type=float, default=104)
    a = ap.parse_args()
    rng = np.random.default_rng(a.seed)
    n = int(SR * a.seconds)
    mix = np.zeros(n + SR)
    beat = 60 / a.bpm
    order = list(rng.permutation(len(CHORDS)))
    bar = beat * 4
    i = 0
    while i * bar < a.seconds:
        chord = CHORDS[order[i % len(order)]]
        s = int(i * bar * SR)
        p = pad([SCALE[c] for c in chord], bar, 0.10)
        add(mix, s, p)
        for step in range(8):  # 8분음표 아르페지오
            if rng.random() < 0.18:
                continue
            note = SCALE[chord[step % 3] + (2 if step % 4 == 3 else 0)] if chord[step % 3] + 2 < len(SCALE) else SCALE[chord[step % 3]]
            st = int((i * bar + step * beat / 2) * SR)
            pl = pluck(note, 0.6, 0.16 if step % 2 == 0 else 0.11)
            add(mix, st, pl)
        for b in range(4):
            st = int((i * bar + b * beat) * SR)
            k = kick(0.35)
            add(mix, st, k)
        i += 1
    mix = mix[:n]
    fade = int(SR * 0.8)
    mix[-fade:] *= np.linspace(1, 0, fade)
    mix[: int(SR * 0.02)] *= np.linspace(0, 1, int(SR * 0.02))
    mix = mix / (np.abs(mix).max() + 1e-9) * 0.5  # 약 -6 dBFS
    pcm = (mix * 32767).astype(np.int16)
    stereo = np.column_stack([pcm, pcm]).ravel()
    with wave.open(a.out, "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(stereo.tobytes())
    print(a.out)


if __name__ == "__main__":
    main()
