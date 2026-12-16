"""「ふたりとも えらいね!ソング」— 8分の6拍子(タタタ・タタタ)のはねるリズム。song.wav と timeline.json を出力する。

使い方: python3 song.py <出力ディレクトリ>   (../nichika-papa/song.py の合成エンジンを再利用)
"""
import json
import os
import sys
import wave

import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, "..", "nichika-papa"))
import song as base  # noqa: E402

SR = base.SR
E = 0.2            # 8分音符 = 1モーラ
BAR = E * 6        # 6/8拍子の1小節
NBARS = 50
TOTAL = NBARS * BAR
TR = 2 ** (-2 / 12)
base.E = E
base.VOICE_SHIFT = TR
base.FORMANT = 1.18
tone, kick, hat, clap = base.tone, base.kick, base.hat, base.clap


def hz(n):
    return base.hz(n) * TR


H1 = "E5 E5 E5 D5 C5 D5 E5 F5 E5 D5 D5 D5"
H2 = "C5 C5 C5 A4 C5 D5 E5 E5 D5 C5 C5 C5"
VA = "E5 E5 D5 C5 C5 D5 E5 E5 C5 A4 A4 A4"
VB = "A4 A4 C5 C5 D5 C5 D5 D5 E5 D5 D5 D5"
VC = "E5 E5 D5 C5 C5 D5 E5 F5 E5 C5 C5 A4"
VD = "A4 C5 C5 D5 D5 E5 D5 D5 B4 C5 C5 C5"
ER = "F5 F5 C5 F5 F5 C5 E5 E5 D5 C5 C5"
# (小節, モーラ列, 音, 歌詞, 場面)  1行 = 2小節(12モーラまで)
LINES = [
    (2, "に ち か の お ね つ さ が っ た よ", H1, "にちかの おねつ さがったよ", "netsu"),
    (4, "げ ん き に な っ て え ら い ね ー", H2, "げんきに なって えらいね", "genki"),
    (6, "きょ う は マ マ と お る す ば ん", VA, "きょうは ママと おるすばん", "rusuban"),
    (8, "ね ん ど で こ ね こ ね あ そ ん だ", VB, "ねんどで こねこね あそんだ", "nendo"),
    (10, "マ マ に お て が み か い た よ", VC, "ママに おてがみ かいたよ", "tegami"),
    (12, "に ち か は きょ う も え ら い ね", VD, "にちかは きょうも えらいね", "erai1"),
    (14, "か づ き は パ パ と ほ い く え ん", VA, "かづきは パパと ほいくえん", "iku"),
    (16, "ひ と り で い っ て が ん ば っ た", VB, "ひとりで いって がんばった", "hitori"),
    (18, "ロ シ ア ご の お と も だ ち と", VC, "ロシアごの おともだちと", "tomo"),
    (20, "い っ ぱ い い っ ぱ い あ そ ん だ", VD, "いっぱい いっぱい あそんだ", "asobu"),
    (22, "プ リ ヴェ ー ト", "E5 E5 F5 F5 D5", "プリヴェート!", "ru1"),
    (23, "ス パ シ ー バ", "D5 D5 F5 F5 E5", "スパシーバ!", "ru2"),
    (24, "ロ シ ア ご い っ ぱ い しゃ べ っ た", VB, "ロシアご いっぱい しゃべった", "shaberu"),
    (26, "か づ き も きょ う も え ら い ね ー", H2, "かづきも きょうも えらいね", "erai2"),
    (28, "く さ い パ パ も だ い す き", "C5 C5 C5 E5 E5 D5 C5 B4 B4 B4", "くさい パパも だいすき", "papa"),
    (30, "や さ し い マ マ も だ い す き", "A4 A4 C5 C5 F5 F5 E5 D5 D5 D5 D5", "やさしい ママも だいすき", "mama"),
    (32, "か づ き と に ち か な か よ し", "C5 C5 C5 E5 E5 D5 C5 C5 B4 B4 B4", "かづきと にちか なかよし", "nakayoshi"),
    (34, "み ん な み ん な だ い す き ー", "A4 C5 D5 F5 E5 D5 D5 E5 F5 F5 F5", "みんな みんな だいすき", "minna"),
    (36, "ふ た り と も が ん ば っ た ね ー", H1, "ふたりとも がんばったね", "final1"),
    (38, "え ら い え ら い え ら い ね ー", ER, "えらい えらい えらいね!", "eraiA"),
    (40, "か ぜ も な お っ て げ ん き だ よ", H1, "かぜも なおって げんきだよ", "naotta"),
    (42, "あ し た は ふ た り で い こ う ね", VB, "あしたは ふたりで いこうね", "ashita"),
    (44, "え ら い え ら い え ら い ね ー", ER, "えらい えらい えらいね!", "eraiB"),
    (46, "ふ た り と も だ い す き だ よ ー", VD, "ふたりとも だいすきだよ", "owari"),
]

CH = {"C": ("C2", ["G3", "C4", "E4"]), "F": ("F2", ["A3", "C4", "F4"]), "G": ("G2", ["G3", "B3", "D4"]),
      "Am": ("A2", ["A3", "C4", "E4"]), "Em": ("E2", ["G3", "B3", "E4"])}
V8 = "C Am F G C Am F C"
CHORDS = f"C G  C G F C  {V8}  {V8}  F G F G F C  Am Em F G Am Em F G  C G F C  C G F G  F C F G  C C".split()
CALM = set(range(28, 36))


def main(out):
    rng = np.random.default_rng(41)
    N = int(TOTAL * SR)
    voice, mel, back = np.zeros(N), np.zeros(N), np.zeros(N)

    def add(buf, y, t, g=1.0):
        i = int(t * SR)
        y = y[: max(0, N - i)]
        buf[i: i + len(y)] += y * g

    timeline, cache = [], {}
    for li, (bar, mo, no, lyric, scene) in enumerate(LINES):
        morae = mo.split()
        notes = no.split()[: len(morae)]
        assert len(morae) == len(notes) and len(morae) <= 12, (lyric, len(morae), len(notes))
        t0 = bar * BAR
        key = (mo, tuple(notes))
        if key not in cache:
            cache[key] = base.sing(morae, notes)
        add(voice, cache[key], t0)
        for i, nn in enumerate(notes):
            if morae[i] not in ("ー", "っ") or i == 0:
                add(mel, tone(hz(nn) * 2, 0.4, "bell"), t0 + i * E, 0.09)
                add(mel, tone(hz(nn), 0.25, "pluck"), t0 + i * E, 0.07)
        timeline.append({"t": round(t0, 3), "d": round(len(morae) * E, 3), "text": lyric, "scene": scene, "line": li})

    assert len(CHORDS) == NBARS, len(CHORDS)
    for b, name in enumerate(CHORDS):
        t0 = b * BAR
        r, ch = hz(CH[name][0]), CH[name][1]
        calm, last = b in CALM, b >= 48
        if last:
            if b == 48:
                for i, n in enumerate(["C4", "G4", "C5", "E5", "G5", "C6"]):
                    add(back, tone(hz(n), 2.0, "bell"), t0 + i * 0.05, 0.25)
                add(back, tone(hz("C2"), 2.0, "bass"), t0, 0.6)
                add(back, kick(), t0, 0.6)
                add(back, clap(rng), t0, 0.3)
            continue
        # ズン・タ・タ ズン・タ・タ(1小節に2回)
        for half in range(2):
            th = t0 + half * 3 * E
            if calm:
                if half == 0:
                    add(back, kick(), th, 0.35)
                for k in range(3):
                    add(back, tone(hz(ch[(k + half) % 3]) * 2, 0.5, "bell"), th + k * E, 0.12 if k == 0 else 0.09)
                continue
            if half == 0:
                add(back, kick(), th, 0.62)
                add(back, tone(r, 0.3, "bass"), th, 0.52)
            else:
                if b >= 2:
                    add(back, clap(rng), th, 0.28)
                add(back, kick(), th, 0.25)
                add(back, tone(r * 1.5, 0.25, "bass"), th, 0.42)
            add(back, tone(r * 2, 0.1, "bass"), th + 2 * E, 0.26)
            for k in (1, 2):
                for n in ch:
                    add(back, tone(hz(n) * 2, 0.13, "pluck"), th + k * E, 0.13)
            for k in range(3):
                add(back, hat(rng), th + k * E, 0.13 if k == 0 else 0.07)
        if calm:
            add(back, tone(r, BAR * 0.95, "bass"), t0, 0.4)
            for n in ch:
                add(back, tone(hz(n), BAR, "pad"), t0, 0.03)
        if b in (1, 5, 13, 21, 27, 35, 39, 43, 47):  # フィルイン(タタタタタタ)
            for i in range(6):
                add(back, clap(rng), t0 + 3 * E + i * E / 2, (0.06 + 0.03 * i) * (0.5 if b == 27 else 1))
        if b in (2, 6, 14, 22, 28, 36):
            n = int(0.9 * SR)
            add(back, np.diff(rng.standard_normal(n) * np.exp(-np.arange(n) / SR * 5), prepend=0), t0, 0.12)
    for i, n in enumerate(H1.split()):  # イントロ
        add(mel, tone(hz(n) * 2, 0.5, "bell"), i * E, 0.3)
        add(mel, tone(hz(n), 0.3, "pluck"), i * E, 0.2)

    mix = voice * 0.7 + mel + back
    mix = np.tanh(mix * 1.15)
    mix /= np.abs(mix).max() / 0.95
    fo = int(0.4 * SR)
    mix[-fo:] *= np.linspace(1, 0, fo)
    with wave.open(f"{out}/song.wav", "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes((mix * 32767).astype(np.int16).tobytes())
    json.dump(timeline, open(f"{out}/timeline.json", "w"), ensure_ascii=False, indent=1)
    print("ok", len(timeline), "phrases, total", TOTAL)


if __name__ == "__main__":
    main(sys.argv[1] if len(sys.argv) > 1 else ".")
