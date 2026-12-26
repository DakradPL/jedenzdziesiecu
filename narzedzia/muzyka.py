"""Nagrywa fragmenty utworów z nut zapisanych poniżej. Wymaga fluidsynth, FluidR3_GM.sf2 i ffmpeg.

Użycie: python3 narzedzia/muzyka.py   (pliki trafiają do src/media)

Zapis: nuta:długość w ćwierćnutach. Długość obowiązuje do następnej zmiany, r to pauza.
Akordy: symbol:długość; styl mówi, jak je zagrać.
"""
import json, os, re, struct, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor

MEDIA = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'src', 'media')
SF2 = '/usr/share/sounds/sf2/FluidR3_GM.sf2'
PIANO, ORGANY, WIOLONCZELA, SMYCZKI, PIZZ, CHOR, TRABKA, PUZON, ORKIESTRA_DETA, OBOJ, FLET, POZYTYWKA, SKRZYPCE, FAGOT = \
    0, 19, 42, 48, 45, 52, 56, 57, 61, 68, 73, 10, 40, 70

# plik, pytanie, odpowiedź, tytuł, autor melodii, tempo, instrument, melodia, akordy, styl, instrument akordów
U = [
 ('Kto skomponował tę melodię?', 'Ludwig van Beethoven („Oda do radości”)', 'Oda do radości', 'Ludwig van Beethoven', 116, SMYCZKI,
  'E4:1 E F G G F E D C C D E E:1.5 D:.5 D:2 E:1 E F G G F E D C C D E D:1.5 C:.5 C:2',
  'C:4 G:4 C:4 G:4 C:4 G:4 C:4 G:2 C:2', 'blok', SMYCZKI),
 ('Jaki tytuł nosi ten utwór Beethovena?', '„Dla Elizy”', 'Dla Elizy', 'Ludwig van Beethoven', 70, PIANO,
  'E5:.25 D#5 E5 D#5 E5 B4 D5 C5 A4:.5 r:.25 C4 E4 A4 B4:.5 r:.25 E4 G#4 B4 C5:.5 r:.25 E4 E5 D#5 E5 D#5 E5 B4 D5 C5 A4:.5 r:.25 C4 E4 A4 B4:.5 r:.25 E4 C5 B4 A4:1.5',
  '=r:2 A2:.25 E3 A3 r:.75 E2:.25 E3 G#3 r:.75 A2:.25 E3 A3 r:.75 r:1.5 A2:.25 E3 A3 r:.75 E2:.25 E3 G#3 r:.75 A2:.25 E3 A3 r:.75', '', PIANO),
 ('Która to symfonia Beethovena?', 'Piąta', 'V symfonia, początek', 'Ludwig van Beethoven', 150, SMYCZKI,
  'r:.5 G4 G G D#4:4 r:.5 F4 F F D4:5 r:.5 G4 G G D#4 G#4 G#4 G#4 G4 D#5 D#5 D#5 C5:2.5 r:.5 G4 G G D4 G#4 G#4 G#4 G4 F5 F5 F5 D5:3',
  '=r:.5 G2 G2 G2 D#2:4 r:.5 F2 F2 F2 D2:5 r:.5 r:8 r:9', '', SMYCZKI),
 ('Jaki tytuł nosi ta kolęda?', '„Cicha noc”', 'Cicha noc', 'Franz Xaver Gruber', 92, POZYTYWKA,
  'G4:1.5 A4:.5 G4:1 E4:3 G4:1.5 A4:.5 G4:1 E4:3 D5:2 D5:1 B4:3 C5:2 C5:1 G4:3',
  'C:6 C:6 G:6 C:6', 'walc', PIANO),
 ('Jaki tytuł nosi ta świąteczna piosenka?', '„Jingle Bells” („Pada śnieg”)', 'Jingle Bells', 'James Lord Pierpont', 190, TRABKA,
  'E5:1 E E:2 E:1 E E:2 E:1 G C5:1.5 D5:.5 E5:4 F5:1 F F:1.5 F:.5 F:1 E E E:.5 E E:1 D D E D:2 G5:2',
  'C:4 C:4 C:4 C:4 F:4 C:4 G:4 G:4', 'marsz', ORKIESTRA_DETA),
 ('Z jakiej okazji śpiewa się tę melodię?', 'Z okazji urodzin („Happy Birthday”)', 'Happy Birthday to You', 'Patty i Mildred Hill', 112, PIANO,
  'G4:.75 G4:.25 A4:1 G4 C5 B4:2 G4:.75 G4:.25 A4:1 G4 D5 C5:2 G4:.75 G4:.25 G5:1 E5 C5 B4 A4 F5:.75 F5:.25 E5:1 C5 D5 C5:3',
  'r:1 C:3 G:3 G:3 C:3 C:3 F:3 G:3 C:3', 'walc', PIANO),
 ('Jaki tytuł nosi ta piosenka śpiewana w kanonie?', '„Panie Janie”', 'Panie Janie (Frère Jacques)', 'melodia ludowa', 132, POZYTYWKA,
  'C5:1 D E C C D E C E F G:2 E:1 F G:2 G:.5 A G F E:1 C G5:.5 A G F E:1 C C G4 C5:2 C:1 G4 C5:2',
  'C:4 C:4 C:4 C:4 C:4 C:4 C:4 C:4', 'blok', PIZZ),
 ('Jaki tytuł nosi ta piosenka dla dzieci?', '„Wlazł kotek na płotek”', 'Wlazł kotek na płotek', 'melodia ludowa', 126, FLET,
  'G5:1 E E F D D C E G:1 G:1 E E F D D C E C:1',
  'C:3 G:3 C:3 C:3 G:3 C:3', 'walc', PIANO),
 ('Kto skomponował ten utwór?', 'Wolfgang Amadeusz Mozart („Eine kleine Nachtmusik”)', 'Eine kleine Nachtmusik', 'Wolfgang Amadeusz Mozart', 128, SMYCZKI,
  'G5:1 r:.5 D5 G5:1 r:.5 D5 G5 D5 G5 B5 D6:1 r C6:1 r:.5 A5 C6:1 r:.5 A5 C6 A5 F#5 A5 D5:1 r',
  '=G4:1 r:.5 D4 G4:1 r:.5 D4 G4 D4 G4 B4 D5:1 r C5:1 r:.5 A4 C5:1 r:.5 A4 C5 A4 F#4 A4 D4:1 r', '', SMYCZKI),
 ('Kto skomponował ten „turecki” utwór?', 'Wolfgang Amadeusz Mozart („Marsz turecki”)', 'Rondo alla turca', 'Wolfgang Amadeusz Mozart', 126, PIANO,
  'B4:.25 A4 G#4 A4 C5:.5 r D5:.25 C5 B4 C5 E5:.5 r F5:.25 E5 D#5 E5 B5 A5 G#5 A5 B5 A5 G#5 A5 C6:1 A5:.5 C6 B5 A5 G5 A5 B5 A5 G5 A5 B5 A5 G5 F#5 E5:2',
  'r:1 Am:2 Am:2 Am:2 Am:2 Em:2 Em:2 B:2 Em:2', 'marsz', PIANO),
 ('Jaki tytuł nosi ten utwór Griega?', '„W grocie Króla Gór”', 'W grocie Króla Gór', 'Edvard Grieg', 138, FAGOT,
  'B2:.5 C#3 D3 E3 F#3 D3 F#3:1 F3:.5 C#3 F3:1 E3:.5 C3 E3:1 B2:.5 C#3 D3 E3 F#3 D3 F#3 B3 A3 F#3 D3 F#3 A3:2 '
  'B3:.5 C#4 D4 E4 F#4 D4 F#4:1 F4:.5 C#4 F4:1 E4:.5 C4 E4:1 B3:.5 C#4 D4 E4 F#4 D4 F#4 B4 A4 F#4 D4 F#4 A4:2',
  '=B1:1 F#2 B1 F#2 B1 F#2 B1 F#2 B1 F#2 B1 F#2 D2 A2 D2 A2 B1 F#2 B1 F#2 B1 F#2 B1 F#2 B1 F#2 B1 F#2 D2 A2 D2 A2', '', PIZZ),
 ('O jakim szwajcarskim łuczniku opowiada opera z tą uwerturą?', 'O Wilhelmie Tellu', 'Uwertura do „Wilhelma Tella”, galop', 'Gioachino Rossini', 150, TRABKA,
  'G4:.25 G4 G4:.5 G4:.25 G4 G4:.5 G4:.25 G4 C5:.5 D5 E5 G4:.25 G4 G4:.5 G4:.25 G4 G4:.5 C5:.25 E5 D5:.5 B4 G4 '
  'G4:.25 G4 G4:.5 G4:.25 G4 G4:.5 G4:.25 G4 C5:.5 D5 E5 C5:.25 E5 G5:1.5 F5:.25 E5 D5 C5:.5 E5 C5:1',
  'r:.5 C:4 C:2 G:2 C:4 C:2 G:.75 C:1.5', 'marsz', ORKIESTRA_DETA),
 ('Z jakiej opery pochodzi ta aria torreadora?', 'Z „Carmen”', 'Pieśń torreadora z „Carmen”', 'Georges Bizet', 108, PUZON,
  'G4:1 A4:.75 G4:.25 E4:1 E4 E4:.75 D4:.25 E4:.75 F4:.25 E4:2 F4:1 D4:.75 G4:.25 E4:2 C4:1 A3:.75 D4:.25 G3:2',
  'C:4 C:4 G:2 C:2 D:2 G:2', 'marsz', SMYCZKI),
 ('Jaki francuski taniec kojarzy się z tą melodią Offenbacha?', 'Kankan', 'Galop z „Orfeusza w piekle”', 'Jacques Offenbach', 200, ORKIESTRA_DETA,
  'C5:2 D5:.5 F5 E5 D5 G5:1 G5 G5:.5 A5 E5 F5 D5:1 D5 D5:.5 F5 E5 D5 C5 C6 B5 A5 G5 F5 E5 D5 '
  'C5:2 D5:.5 F5 E5 D5 G5:1 G5 G5:.5 A5 E5 F5 D5:1 D5 D5:.5 F5 E5 D5 C5 G5 D5 E5 C5:2',
  'C:2 G:2 C:4 G:4 C:2 G:2 C:2 G:2 C:4 G:4 C:4', 'marsz', SMYCZKI),
 ('Kto jest uznawany za kompozytora tej toccaty?', 'Jan Sebastian Bach', 'Toccata d-moll', 'Jan Sebastian Bach', 66, ORGANY,
  'A5:.125 G5 A5:2 r:.5 G5:.125 F5 E5 D5 C#5:.5 D5:1.5 r:1 A4:.125 G4 A4:2 r:.5 E4:.25 F4 C#4 D4:1.5 r:1 A3:.125 G3 A3:2 r:.5 G3:.125 F3 E3 D3 C#3:.5 D3:2',
  '=A4:.125 G4 A4:2 r:.5 G4:.125 F4 E4 D4 C#4:.5 D4:1.5 r:1 A3:.125 G3 A3:2 r:.5 E3:.25 F3 C#3 D3:1.5 r:1 A2:.125 G2 A2:2 r:.5 G2:.125 F2 E2 D2 C#2:.5 D2:2', '', ORGANY),
 ('Podczas jakiej uroczystości gra się ten marsz?', 'Podczas ślubu („Marsz weselny” Wagnera)', 'Chór weselny z „Lohengrina”', 'Richard Wagner', 84, ORGANY,
  'G4:1 C5:.75 C5:.25 C5:2 G4:1 D5:.75 B4:.25 C5:2 G4:1 C5:.75 F5:.25 F5:1 E5:.75 D5:.25 C5:1 B4:.75 C5:.25 D5:2',
  'C:4 G:2 C:2 C:2 F:2 C:2 G:2', 'blok', ORGANY),
 ('Jaką porę roku opisuje ten koncert Vivaldiego?', 'Wiosnę', '„Wiosna” z „Czterech pór roku”', 'Antonio Vivaldi', 104, SKRZYPCE,
  'C5:.5 E5 E5 E5 D5:.25 C5 G5:1.5 G5:.25 F5 E5:.5 E5 E5 D5:.25 C5 G5:1.5 G5:.25 F5 E5:.5 F5:.25 G5 F5:.5 E5 D5:1.5 '
  'C5:.5 E5 E5 E5 D5:.25 C5 G5:1.5 G5:.25 F5 E5:.5 E5 E5 D5:.25 C5 G5:1.5 G5:.25 F5 E5:.5 F5:.25 G5 F5:.5 E5 D5:1.5',
  'r:.5 C:4 C:4 C:1 F:1 G:2 C:4 C:4 C:1 F:1 G:1.5', 'blok', SMYCZKI),
 ('Z jakiego baletu Czajkowskiego pochodzi ten temat?', '„Jezioro łabędzie”', 'Temat z „Jeziora łabędziego”', 'Piotr Czajkowski', 92, OBOJ,
  'F#5:2 B4:.5 C#5 D5 E5 F#5:1.5 D5:.5 F#5:1.5 D5:.5 F#5:1.5 B4:.5 D5 B4 G4 D5 B4:4',
  'Bm:4 Bm:4 Bm:2 G:2 Bm:4', 'blok', SMYCZKI),
 ('Kto skomponował tę arię z „Rigoletta”?', 'Giuseppe Verdi („La donna è mobile”)', 'La donna è mobile', 'Giuseppe Verdi', 84, TRABKA,
  'E5:.5 E5 E5 G5:.75 F5:.25 D5:.5 D5 D5 D5 F5:.75 E5:.25 C5:.5 E5 E5 E5 G5:.75 F5:.25 D5:.5 D5 D5 D5 F5:.75 E5:.25 C5:.5',
  'C:1.5 G:1.5 G:1.5 C:1.5 C:1.5 G:1.5 G:1.5 C:1.5', 'walc8', SMYCZKI),
 ('Jaki tytuł nosi ten standard z Nowego Orleanu?', '„When the Saints Go Marching In”', 'When the Saints Go Marching In', 'melodia tradycyjna', 184, TRABKA,
  'r:1 C5 E F G:4 r:1 C E F G:4 r:1 C E F G:2 E C E D:4 r:1 E E D C:3 C:1 E:2 G:1 G F:4 r:1 E:1 F:1 r:1 G:2 E C D C:4',
  'r:4 C:4 C:4 C:4 C:4 C:4 C:4 G:4 G:4 C:4 C:4 F:4 F:4 C:4 G:4 C:4', 'marsz', PUZON),
 ('Z jakiego filmu z 1973 roku o oszustach znana jest ta melodia?', '„Żądło”', 'The Entertainer', 'Scott Joplin', 84, PIANO,
  'D4:.25 D#4 E4 C5:.5 E4:.25 C5:.5 E4:.25 C5:1.25 r:.25 C5 D5 D#5 E5 C5 D5 E5:.5 B4:.25 D5:.5 C5:1.5 D4:.25 D#4 '
  'E4 C5:.5 E4:.25 C5:.5 E4:.25 C5:1.25 r:.25 C5 D5 D#5 E5 C5 D5 E5:.5 B4:.25 D5:.5 C5:2',
  'r:.5 C:2 C:2 G:2 C:2 C:2 C:2 G:2 C:2', 'marsz', PIANO),
 ('Kto skomponował ten słynny kanon?', 'Johann Pachelbel', 'Kanon D-dur', 'Johann Pachelbel', 100, SMYCZKI,
  'F#5:2 E5 D5 C#5 B4 A4 B4 C#5 D5:1 F#5 A5 G5 F#5 D5 F#5 E5 D5 B4 D5 A5 G5 B5 A5 G5',
  'D:2 A:2 Bm:2 F#m:2 G:2 D:2 G:2 A:2 D:2 A:2 Bm:2 F#m:2 G:2 D:2 G:2 A:2', 'blok', SMYCZKI),
 ('Jaką porę dnia przedstawia ten utwór Griega?', 'Poranek', 'Poranek z „Peer Gynta”', 'Edvard Grieg', 92, FLET,
  'B5:.5 G#5 F#5 E5 F#5 G#5 B5 G#5 F#5 E5 F#5:.25 G#5 F#5 G#5 B5:.5 G#5 B5 C#6 G#5 C#6 B5 G#5 F#5 E5:1.5',
  'E:3 E:3 C#m:3 E:3', 'blok', SMYCZKI),
 ('Kto skomponował ten marsz żałobny?', 'Fryderyk Chopin', 'Marsz żałobny z sonaty b-moll', 'Fryderyk Chopin', 58, PIANO,
  'A#3:1 A#3:.75 A#3:.25 A#3:1 C#4:.75 C4:.25 C4:.75 A#3:.25 A#3:.75 A3:.25 A#3:2 A#3:1 A#3:.75 A#3:.25 A#3:2',
  '=A#1:.5 F2 A#1 F#2 A#1 F2 A#1 F#2 A#1 F2 A#1 F#2 A#1 F2 A#1 F#2 A#1 F2 A#1 F#2 A#1 F2 A#1 F#2', '', PIANO),
 ('Hymn jakiego państwa słyszysz?', 'Wielkiej Brytanii', 'God Save the King', 'autor nieznany', 92, ORKIESTRA_DETA,
  'G4:1 G4 A4 F#4:1.5 G4:.5 A4:1 B4 B4 C5 B4:1.5 A4:.5 G4:1 A4 G4 F#4 G4:3',
  'G:2 Am:1 D:3 G:3 G:2 Em:1 Am:1 G:.5 D:1.5 G:3', 'blok', PUZON),
 ('Hymn jakiego państwa słyszysz?', 'Stanów Zjednoczonych', 'The Star-Spangled Banner', 'John Stafford Smith', 100, TRABKA,
  'G4:.75 E4:.25 C4:1 E4 G4 C5:2 E5:.75 D5:.25 C5:1 E4 F#4 G4:2 G4:.5 G4 E5:1.5 D5:.5 C5:1 B4:2 A4:.5 B4 C5:1 C5 G4 E4 C4:2',
  'r:1 C:3 Am:3 Am:1 D:2 G:3 C:3 G:3 C:3 C:3', 'blok', PUZON),
 ('Hymn jakiego państwa słyszysz?', 'Niemiec', 'Pieśń Niemców', 'Joseph Haydn', 92, SMYCZKI,
  'C4:1.5 D4:.5 E4:1 D4 F4 E4 D4:.5 B3 C4:1 A4 G4 F4 E4 D4 E4:.5 C4 G4:2',
  'C:2 C:1 G:1 F:1 C:1 G:1 C:1 F:1 C:1 G:1 C:1 G:4', 'blok', SMYCZKI),
 ('Kto skomponował tę kołysankę?', 'Johannes Brahms', 'Kołysanka', 'Johannes Brahms', 84, POZYTYWKA,
  'E4:.5 E4 G4:2 E4:.5 E4 G4:2 E4:.5 G4 C5:1 B4 A4 A4 G4 D4:.5 E4 F4:2 D4:.5 E4 F4:2 D4:.5 F4 B4 A4 G4:1 B4 C5:2',
  'r:1 C:3 C:3 C:3 C:2 G:1 G:3 G:3 G:3 C:2', 'walc', PIANO),
 ('Lot jakiego owada opisuje ta muzyka?', 'Trzmiela', 'Lot trzmiela', 'Nikołaj Rimski-Korsakow', 150, SKRZYPCE,
  'E6:.25 D#6 D6 C#6 D6 C#6 C6 B5 C6 B5 A#5 A5 G#5 G5 F#5 F5 E5 D#5 D5 C#5 D5 C#5 C5 B4 C5 B4 A#4 A4 G#4 G4 F#4 F4 '
  'E4 F4 E4 D#4 E4 F4 E4 D#4 E4 F4 E4 D#4 E4 F4 F#4 G4 G#4 A4 G#4 G4 G#4 A4 G#4 G4 G#4 A4 G#4 G4 G#4 A4 A#4 B4 '
  'C5 B4 A#4 B4 C5 B4 A#4 B4 C5 B4 A#4 B4 C5 C#5 D5 D#5 E5 F5 E5 D#5 E5 F5 E5 D#5 E5 F5 E5 D#5 E5 F5 F#5 G5 A5:1',
  '=r:8 A3:.5 r E3 r A3 r E3 r E3 r B3 r E3 r B3 r A3 r E3 r A3 r E3 r A3 r E3 r A3 r E3 r A3:1', '', PIZZ),
]

STOPNIE = {'C': 0, 'D': 2, 'E': 4, 'F': 5, 'G': 7, 'A': 9, 'B': 11}


def wys(n, okt=4):
    m = re.fullmatch(r'([A-G])(#?)(\d?)', n)
    okt = int(m[3]) if m[3] else okt
    return 12 * (okt + 1) + STOPNIE[m[1]] + (m[2] == '#'), okt


def nuty(tekst):
    """Zwraca [(start, długość, wysokość)] i długość całości."""
    t, d, okt, w = 0.0, 1.0, 4, []
    for z in tekst.split():
        n, _, dl = z.partition(':')
        d = float(dl) if dl else d
        if n != 'r':
            p, okt = wys(n, okt)
            w.append((t, d, p))
        t += d
    return w, t


def akordy(tekst, styl):
    if tekst.startswith('='):
        return nuty(tekst[1:])
    t, w = 0.0, []
    for z in tekst.split():
        n, dl = z.split(':')
        d = float(dl)
        if n != 'r':
            moll = n.endswith('m')
            b = 36 + STOPNIE[n[0]] + ('#' in n)
            trojdzwiek = [b + 12, b + (15 if moll else 16), b + 19]
            if styl == 'blok':
                w += [(t, d, p) for p in [b] + trojdzwiek]
            else:
                krok, metrum = {'walc': (1, 3), 'walc8': (.5, 3), 'marsz': (.5, 2)}[styl]
                i = 0
                while i * krok < d - 1e-6:
                    if i % metrum == 0:
                        w.append((t + i * krok, krok * .9, b if (i // metrum) % 2 == 0 or styl != 'marsz' else b + 7))
                    else:
                        w += [(t + i * krok, krok * .6, p) for p in trojdzwiek]
                    i += 1
        t += d
    return w, t


def vlq(n):
    b = [n & 127]
    while n > 127:
        n >>= 7
        b.insert(0, n & 127 | 128)
    return bytes(b)


def midi(tempo, sciezki):
    def blok(zd):
        dane, t = b'', 0
        for kiedy, _, z in sorted(zd):
            dane += vlq(kiedy - t) + z
            t = kiedy
        dane += vlq(480) + b'\xff\x2f\x00'
        return b'MTrk' + struct.pack('>I', len(dane)) + dane
    out = b'MThd' + struct.pack('>IHHH', 6, 1, len(sciezki), 480)
    for k, (prog, glosnosc, ns) in enumerate(sciezki):
        zd = [(0, 0, b'\xff\x51\x03' + struct.pack('>I', round(6e7 / tempo))[1:]), (0, 0, bytes([0xC0 | k, prog]))]
        for t, d, p in ns:
            v = glosnosc + (6 if t % 1 == 0 else 0)
            zd += [(round(t * 480), 2, bytes([0x90 | k, p, v])), (round((t + d * .95) * 480), 1, bytes([0x80 | k, p, 0]))]
        out += blok(zd)
    return out


def nagraj(i, u, tmp):
    pyt, odp, tytul, autor, tempo, ins, mel, ak, styl, ins2 = u
    m, dm = nuty(mel)
    a, da = akordy(ak, styl)
    if abs(dm - da) > 1e-6:
        return f'{tytul}: melodia {dm}, akordy {da}'
    sek = dm * 60 / tempo
    f = os.path.join(tmp, str(i))
    open(f + '.mid', 'wb').write(midi(tempo, [(ins, 100, m), (ins2, 62, a)]))
    subprocess.run(['fluidsynth', '-ni', '-g', '0.7', '-r', '44100', '-F', f + '.wav', SF2, f + '.mid'], check=True, capture_output=True)
    # Krótkie melodie wracają, żeby fragment trwał około 15 sekund.
    razy = max(1, round(14 / sek))
    dl = min(16, sek * razy + 1)
    if razy > 1:
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f + '.wav', '-t', str(sek), f + 'a.wav'], check=True)
        open(f + '.txt', 'w').write(f"file '{f}a.wav'\n" * (razy - 1) + f"file '{f}.wav'\n")
        we = ['-f', 'concat', '-safe', '0', '-i', f + '.txt']
    else:
        we = ['-i', f + '.wav']
    subprocess.run(['ffmpeg', '-v', 'error', '-y', *we, '-t', str(dl), '-af', f'loudnorm=I=-16:TP=-1.5,afade=t=out:st={dl - 1.2}:d=1.2',
                    '-ar', '44100', '-ac', '1', '-b:a', '64k', os.path.join(MEDIA, f'm{i:02d}.mp3')], check=True)
    return None


if __name__ == '__main__':
    with tempfile.TemporaryDirectory() as tmp, ThreadPoolExecutor(4) as ex:
        bledy = [b for b in ex.map(lambda x: nagraj(*x, tmp), [(i, u) for i, u in enumerate(U, 1)]) if b]
    if bledy:
        sys.exit('Długości się nie zgadzają:\n' + '\n'.join(bledy))
    spis = os.path.join(MEDIA, 'spis.json')
    reszta = [m for m in json.load(open(spis)) if m['typ'] != 'muzyka']
    for i, u in enumerate(U, 1):
        reszta.append({'typ': 'muzyka', 'plik': f'm{i:02d}.mp3', 'p': u[0], 'o': u[1],
                       'zrodlo': f'{u[2]}, {u[3]}. Wykonanie syntezowane na potrzeby gry, brzmienia FluidR3 (Frank Wen, licencja MIT)'})
    json.dump(reszta, open(spis, 'w'), ensure_ascii=False, indent=1)
    print(len(U), 'nagrań')
