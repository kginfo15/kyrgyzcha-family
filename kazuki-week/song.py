"""「かづきの いっしゅうかん」— げつようびから にちようびまでの歌(約2分)。song.wav と timeline.json を出力する。

リズムは「ドン・ドン・パッ」+ うら打ち。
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
BPM = 132
BEAT = 60 / BPM
E = BEAT / 2
BAR = BEAT * 4
NBARS = 66
TOTAL = NBARS * BAR
TR = 2 ** (-2 / 12)
base.E = E
base.VOICE_SHIFT = TR
base.FORMANT = 1.2
tone, kick, hat, clap = base.tone, base.kick, base.hat, base.clap


def hz(n):
    return base.hz(n) * TR


SONG = []
_line = [0]
CHORDS = [None] * NBARS
TITLE_BARS, CALM = [], set()


def ph(bar, beat, morae, notes, lyric, scene, new=False):
    if new:
        _line[0] += 1
    m = morae.split()
    n = notes.split()[: len(m)]
    assert len(m) == len(n), (lyric, len(m), len(n))
    assert beat * 2 + len(m) <= 8 or bar in (2,), (lyric, "too long for bar")
    SONG.append((bar, beat, m, n, lyric, scene, _line[0]))


UNITS = [
    ("E5 E5 C5 C5 D5 D5 E5 C5", "D5 D5 B4 B4 B4", "D5 E5 D5 B4", ("C", "G")),
    ("C5 C5 A4 A4 C5 D5 E5 E5", "E5 E5 D5 B4 B4", "B4 D5 E5 E5", ("Am", "Em")),
    ("F5 F5 E5 D5 C5 C5 A4 C5", "C5 C5 E5 E5 E5", "E5 D5 C5 C5", ("F", "C")),
    ("D5 D5 B4 B4 D5 E5 F5 F5", "E5 D5 D5 B4 B4", "D5 E5 F5 F5", ("G", "G")),
]


def unit(bar, u, a, a_ly, b, b_ly, r, r_ly, scene, scene_b=None, rbeat=2):
    A, B, R, ch = UNITS[u]
    CHORDS[bar], CHORDS[bar + 1] = ch
    ph(bar, 0, a, A, a_ly, scene, new=True)
    ph(bar + 1, 0, b, B, b_ly, scene_b or scene)
    ph(bar + 1, rbeat, r, R, r_ly, scene_b or scene)


def day(bar, key, title, title_ly, units, last, last_ly, last_scene):
    """1日ぶん: タイトル1小節 + ユニット(2小節ずつ) + しめの1小節"""
    TITLE_BARS.append(bar)
    CHORDS[bar] = "C"
    ph(bar, 0, title, "C5 C5 E5 E5 F5", title_ly, key + "_t", new=True)
    ph(bar, 3, "ハ イ", "E5 E5", "ハイ!", key + "_t")
    b = bar + 1
    for i, u in enumerate(units):
        unit(b, (0, 1, 2, 3)[i % 4], *u[:6], key + "_" + u[6], (key + "_" + u[7]) if len(u) > 7 and isinstance(u[7], str) else None,
             rbeat=u[8] if len(u) > 8 else 2)
        b += 2
    CHORDS[b] = "G"
    ph(b, 0, last, "D5 D5 B4 B4 D5 E5 D5 D5", last_ly, key + "_" + last_scene, new=True)
    return b + 1


CHORDS[0], CHORDS[1], CHORDS[2], CHORDS[3] = "C", "G", "C", "G"
ph(2, 0, "か づ き の", "C5 C5 E5 E5", "かづきの", "intro", new=True)
ph(2, 2, "い っ しゅ う か ん", "D5 D5 E5 F5 E5 D5", "いっしゅうかん", "intro")
ph(3, 2, "ス タ ー ト", "D5 E5 F5 F5", "スタート!", "intro")

b = day(4, "mon", "げ つ よ う び", "げつようび", [
    ("マ マ と さ ん に ん で", "ママと さんにんで", "しゅ っ ぱ つ", "しゅっぱつ", "バ イ バ イ", "バイバイ!", "go"),
    ("サ チ ノ と べ ん きょ う", "サチノと べんきょう", "お え か き", "おえかき", "い っ ぱ い", "いっぱい", "sachino", "draw"),
    ("に ち か は ゲ ー ム で", "にちかは ゲームで", "な か よ し", "なかよし", "ニ ー ハ オ", "ニーハオ!", "game"),
    ("ス ー プ も ご は ん も", "スープも ごはんも", "ぜ ん ぶ", "ぜんぶ", "た べ た", "たべた!", "lunch"),
], "お ひ る ね ぐ ー ぐ ー", "おひるね ぐーぐー", "nap")
CALM.add(b - 1)
b = day(b, "tue", "か よ う び", "かようび", [
    ("に ち か は お ね つ で", "にちかは おねつで", "お や す み", "おやすみ", "え ー ん", "えーん", "netsu"),
    ("か づ き は パ パ と", "かづきは パパと", "ほ い く え ん", "ほいくえん", "ゴ ー", "ゴー!", "go", None, 2.5),
    ("ス タ ン プ い つ つ も", "スタンプ いつつも", "も ら っ た", "もらった", "や っ た ー", "やったー!", "stamp"),
], "ロ シ ア ご ぺ ら ぺ ら", "ロシアご ぺらぺら", "ru")
b = day(b, "wed", "す い よ う び", "すいようび", [
    ("パ パ と バ イ バ イ", "パパと バイバイ", "ひ と り で", "ひとりで", "ク ラ ス", "クラス!", "bye"),
    ("サ チ ノ の じゅ ぎょ う", "サチノの じゅぎょう", "が ん ば っ た", "がんばった", "イェ イ", "イェイ!", "sachino", None, 2.5),
    ("ア ゼ ル せ ん せ い と", "アゼルせんせいと", "お り が み", "おりがみ", "ツ リ ー", "ツリー!", "origami"),
], "ク リ ス マ ス ツ リ ー", "クリスマスツリー!", "tree")
b = day(b, "thu", "も く よ う び", "もくようび", [
    ("きょ う も げ ん き に", "きょうも げんきに", "ほ い く え ん", "ほいくえん", "ゴ ー", "ゴー!", "go", None, 2.5),
    ("ご は ん も い っ ぱ い", "ごはんも いっぱい", "た べ た よ", "たべたよ", "も ぐ も ぐ", "もぐもぐ", "gohan"),
    ("パ パ が ご ほ う び", "パパが ごほうび", "お か し を", "おかしを", "く れ た", "くれた!", "okashi"),
], "が ん ば っ て る か ら", "がんばってるから!", "ganba")
b = day(b, "fri", "き ん よ う び", "きんようび", [
    ("ほ い く え ん の あ と", "ほいくえんの あと", "マ マ と", "ママと", "プ ー ル", "プール!", "go"),
    ("マ マ と ば ちゃ ば ちゃ", "ママと ばちゃばちゃ", "ば ちゃ ば ちゃ", "ばちゃばちゃ", "ば ちゃ ば ちゃ", "ばちゃばちゃ", "pool"),
    ("サ ン グ ラ ス か け て", "サングラス かけて", "に ち か が", "にちかが", "み て た", "みてた", "sun"),
], "ふ ゆ な の に な ん で", "ふゆなのに なんで?", "naze")
sat0 = b
b = day(b, "sat", "ど よ う び", "どようび", [
    ("こ ん ど は か づ き が", "こんどは かづきが", "お ね つ", "おねつ", "あ ち ち", "あちち", "netsu"),
    ("ね な が ら テ レ ビ を", "ねながら テレビを", "み て た よ", "みてたよ", "ご ろ ご ろ", "ごろごろ", "tv"),
    ("に ち か は げ ん き に", "にちかは げんきに", "あ そ ん で", "あそんで", "た の し い", "たのしい", "nichika"),
], "は や く よ く な あ れ", "はやく よくなあれ", "yoku")
CALM.update(range(sat0 + 1, sat0 + 5))
CALM.add(b - 1)
b = day(b, "sun", "に ち よ う び", "にちようび", [
    ("か づ き も げ ん き に", "かづきも げんきに", "な っ た よ", "なったよ", "や っ た ー", "やったー!", "genki"),
    ("に ち か は ダ ン ス で", "にちかは ダンスで", "ギャ ー ギャ ー", "ギャーギャー", "ギャ ー ギャ ー", "ギャーギャー!", "dance"),
    ("そ ん な の か ん け い", "そんなの かんけい", "ね え っ て", "ねえって", "さ け ぶ", "さけぶ!", "kankei"),
], "お も し ろ す ぎ る よ", "おもしろすぎるよ!", "warau")
assert b == 62, b
for i, c in enumerate(["C", "F", "G", "C"]):
    CHORDS[62 + i] = c
ph(62, 0, "い っ しゅ う か ん", "E5 E5 D5 C5 D5 E5", "いっしゅうかん", "end", new=True)
ph(63, 0, "が ん ば っ た ね", "F5 F5 E5 D5 C5 D5", "がんばったね!", "end")
ph(64, 0, "か づ き も に ち か も", "D5 D5 B4 B4 D5 E5 F5 F5", "かづきも にちかも", "end", new=True)
ph(65, 0, "だ い す き", "E5 E5 D5 C5", "だいすき!", "end")
ph(65, 2.5, "イェ ー イ", "E5 E5 E5", "イェーイ!", "end")

CH = {"C": ("C2", ["G3", "C4", "E4"]), "F": ("F2", ["A3", "C4", "F4"]), "G": ("G2", ["G3", "B3", "D4"]),
      "Am": ("A2", ["A3", "C4", "E4"]), "Em": ("E2", ["G3", "B3", "E4"])}


def stomp():
    t = np.arange(int(0.3 * SR)) / SR
    return np.sin(2 * np.pi * (42 * t + 70 * (1 - np.exp(-t * 26)) / 26)) * np.exp(-t * 11) * 1.2


def main(out):
    rng = np.random.default_rng(51)
    N = int((TOTAL + 0.5) * SR)
    voice, mel, back = np.zeros(N), np.zeros(N), np.zeros(N)

    def add(buf, y, t, g=1.0):
        i = int(t * SR)
        y = y[: max(0, N - i)]
        buf[i: i + len(y)] += y * g

    timeline, cache = [], {}
    for bar, beat, morae, notes, lyric, scene, line in SONG:
        t0 = bar * BAR + beat * BEAT
        key = (tuple(morae), tuple(notes))
        if key not in cache:
            cache[key] = base.sing(morae, notes)
        add(voice, cache[key], t0)
        for i, nn in enumerate(notes):
            if morae[i] not in ("ー", "っ") or i == 0:
                add(mel, tone(hz(nn) * 2, 0.4, "bell"), t0 + i * E, 0.10)
                add(mel, tone(hz(nn), 0.25, "pluck"), t0 + i * E, 0.08)
        timeline.append({"t": round(t0, 3), "d": round(len(morae) * E, 3), "text": lyric, "scene": scene, "line": line})
    timeline.sort(key=lambda p: p["t"])

    assert all(CHORDS), [i for i, c in enumerate(CHORDS) if not c]
    for b, name in enumerate(CHORDS):
        t0 = b * BAR
        r, ch = hz(CH[name][0]), CH[name][1]
        calm, title = b in CALM, b in TITLE_BARS
        if title:  # ようびのファンファーレ
            n = int(0.9 * SR)
            add(back, np.diff(rng.standard_normal(n) * np.exp(-np.arange(n) / SR * 5), prepend=0), t0, 0.14)
            for i, nn in enumerate(["C4", "E4", "G4", "C5"]):
                add(back, tone(hz(nn) * 2, 0.5, "bell"), t0 + i * E / 2, 0.14)
        if calm:
            for i in range(4):
                tb = t0 + i * BEAT
                add(back, tone(hz(ch[i % 3]) * 2, 0.5, "bell"), tb, 0.13)
                add(back, tone(hz(ch[(i + 1) % 3]) * 2, 0.5, "bell"), tb + E, 0.10)
                if i % 2 == 0:
                    add(back, kick(), tb, 0.3)
            add(back, tone(r, BAR * 0.95, "bass"), t0, 0.4)
            for n in ch:
                add(back, tone(hz(n), BAR, "pad"), t0, 0.03)
            continue
        # ドン・ドン・パッ(1小節に2回)
        for half in range(2):
            th = t0 + half * 2 * BEAT
            add(back, stomp(), th, 0.6)
            add(back, stomp(), th + E, 0.55)
            if b >= 2:
                add(back, clap(rng), th + BEAT, 0.34)
                add(back, clap(rng), th + BEAT + 0.012, 0.2)
            add(back, tone(r, 0.2, "bass"), th, 0.5)
            add(back, tone(r, 0.14, "bass"), th + E, 0.4)
            add(back, tone(r * (1.5 if half else 2), 0.16, "bass"), th + BEAT + E, 0.34)
        for i in range(4):  # うら打ち
            tb = t0 + i * BEAT
            for n in ch:
                add(back, tone(hz(n) * 2, 0.11, "pluck"), tb + E, 0.14)
            add(back, hat(rng), tb + E, 0.12)
            add(back, hat(rng), tb, 0.05)
        if (b + 1) in TITLE_BARS or b == 61:  # つぎのようびへのフィルイン
            for i in range(8):
                add(back, clap(rng), t0 + 2 * BEAT + i * E / 2, 0.06 + 0.025 * i)
    for i, n in enumerate("C5 C5 E5 E5 D5 D5 E5 F5 E5 D5 C5 - D5 E5 F5 -".split()):  # イントロ
        if n != "-":
            add(mel, tone(hz(n) * 2, 0.5, "bell"), i * E, 0.3)
            add(mel, tone(hz(n), 0.3, "pluck"), i * E, 0.2)
    for i, n in enumerate(["C5", "E5", "G5", "C6"]):
        add(back, tone(hz(n), 1.2, "bell"), TOTAL - 0.25 + i * 0.04, 0.2)

    mix = voice * 0.68 + mel + back
    mix = np.tanh(mix * 1.15)[: int(TOTAL * SR)]
    mix /= np.abs(mix).max() / 0.95
    fo = int(0.25 * SR)
    mix[-fo:] *= np.linspace(1, 0, fo)
    with wave.open(f"{out}/song.wav", "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes((mix * 32767).astype(np.int16).tobytes())
    json.dump(timeline, open(f"{out}/timeline.json", "w"), ensure_ascii=False, indent=1)
    print("ok", len(timeline), "phrases, total", round(TOTAL, 2), "scenes", sorted({p["scene"] for p in timeline}))


if __name__ == "__main__":
    main(sys.argv[1] if len(sys.argv) > 1 else ".")
