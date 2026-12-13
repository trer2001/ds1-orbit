"""Below the Meridian. Original music and sound design, 54 s, 48 kHz stereo.

The oscillators, bow noise, resonant metals and room responses are generated
here. No samples, soundfonts or audio files are read.
"""
from pathlib import Path
import numpy as np
from scipy import signal, ndimage
import soundfile as sf

SR = 48000
DURATION = 54
N = DURATION * SR
PI = np.pi
TAU = 2 * PI
rng = np.random.default_rng(403722)
rand = rng.uniform
mix = np.zeros((N, 2), dtype=np.float64)
send = np.zeros_like(mix)


def hz(midi):
    return 440 * 2.0 ** ((midi-69) / 12)


def time(length):
    return np.arange(round(length * SR), dtype=np.float64) / SR


def curve(x):
    x = np.clip(x, 0, 1)
    return x*x*(3-2*x)


def gate(t, length, attack, release):
    return curve(t/attack) * curve((length-t)/release)


def band(x, lo=0, hi=0, order=2):
    if lo and hi:
        sos = signal.butter(order, (lo, hi), 'bandpass', fs=SR, output='sos')
    elif lo:
        sos = signal.butter(order, lo, 'highpass', fs=SR, output='sos')
    else:
        sos = signal.butter(order, hi, 'lowpass', fs=SR, output='sos')
    return signal.sosfilt(sos, x, axis=0)


def rms(x):
    return np.sqrt(np.mean(np.square(x)) + 1e-20)


def wind(t, lo, hi):
    x = band(rng.standard_normal(len(t)), lo, hi)
    return x / rms(x)


def lfo(t, rate):
    return np.sin(TAU*rate*t + rand(0, TAU))


def voice(start, x, level, pan=0, space=.25):
    """Constant-power placement and independent pre-fader ambience send."""
    i = round(start * SR)
    a, b = max(0, i), min(N, i + len(x))
    if b <= a:
        return
    phase = (1 + pan) * (PI/4)
    for ch, gain in enumerate((np.cos(phase), np.sin(phase))):
        y = (x * gain)[a-i:b-i] * level
        mix[a:b, ch] += y
        send[a:b, ch] += space * y


def resonator(noise, f, q):
    b, a = signal.iirpeak(f, q, fs=SR)
    y = signal.lfilter(b, a, noise)
    return y / rms(y)


# The dynamic spectra are rendered to paired 4096-sample cyclic tables for
# every player. The tables differ in bow pressure but share partial phases.
def spectra(f, kind):
    size = 4096
    k = np.arange(1, min(52, int(7200 / f)) + 1)
    freq = f*k
    def peak(center, width):
        return np.exp(-.5*((freq-center)/width)**2)
    if kind == 'bow':
        formant = .53 + .85*peak(345,127) + .68*peak(786,156) + .43*peak(2320,475)
        roll, dull, brilliant = .94, 980, 3800
    elif kind == 'horn':
        formant = .68 + .48*peak(390,190)+.32*peak(890,238)
        roll, dull, brilliant = .83, 480, 1610
    else:
        formant = .30 + 1.21*peak(442,123) + .59*peak(970,151) + .19*peak(2450,195)
        roll, dull, brilliant = 1.05, 770, 2460
    phase = np.exp(1j*rand(0, TAU, len(k)))
    partials = phase * formant * rand(.79,1.21,len(k)) / k**roll
    def generate(cutoff):
        coeff = np.zeros(size//2+1, dtype=np.complex128)
        coeff[k] = partials / (1 + (freq/cutoff)**2)
        wave = np.fft.irfft(coeff, n=size)
        return np.r_[wave,wave[0]] / rms(wave)
    return generate(dull), generate(brilliant)


def sustain(start, end, midi, level, pan, kind='bow', players=3, attack=1.42, release=1.73):
    base = hz(midi)
    for player in range(players):
        onset = start + rand(-.105,.13)
        length = end-onset + rand(-.11,.14)
        t = time(length)
        vibrato = rand(4.25,5.75)
        amount = {'bow':9, 'horn':3.3, 'air':6.2}[kind]
        cents = rand(-2.2,2.2) + (player-(players-1)/2)*3.95
        cents += lfo(t, rand(.18,.37))*2.2 + lfo(t,rand(.43,.88))*1.15
        depth = amount * curve(t/rand(.58,1.57)) * (.68+.28*lfo(t,rand(.24,.62)))
        cents += depth*np.sin(TAU*vibrato*t+.58*lfo(t,.93)+rand(0, TAU))
        cents -= rand(2.6,13.5)*np.exp(-5*t)
        pos = np.remainder(np.cumsum(base/SR * np.exp2(cents/1200)), 1.0)*4096
        idx = pos.astype(np.int32)
        frac = pos-idx
        def table(x):
            return x[idx] + frac * (x[idx+1]-x[idx])
        soft, force = spectra(base, kind)
        env = gate(t,length,attack*rand(.88,1.15),release*rand(.86,1.18))
        arc = np.sin(PI*t/length)
        bright = (.17+.37*arc + .083*lfo(t,rand(.15,.43)))*env
        if kind == 'horn':
            bright *= .64
        tone = table(soft)*(1-bright) + table(force)*bright
        if kind == 'bow':
            # Slight rosin noise with the envelope of each bow stroke.
            tone += (.014 + .021*bright)*wind(t,590,4160)
        env *= (.61+.42*arc) * (1+.075*lfo(t,.285)+.037*lfo(t,.63)+.018*lfo(t,4.52))
        p = pan + .41*((2*player+1)/players-1) + rand(-.043,.043)
        voice(onset,tone*env,level / np.sqrt(players),np.clip(p,-.9,.9),.43 if kind!='air' else .74)


def pedal(start, stop, note, level):
    length = stop-start
    t = time(length)
    f = hz(note)
    phase = TAU*f*t + .081*lfo(t,.31)
    tone = .64*np.sin(phase)+.76*np.sin(2*phase+.3)+.29*np.sin(3*phase-1.42)
    tone += .14*np.sin(4*phase+.34*lfo(t,.18))
    voice(start,tone*gate(t,length,1.17,1.93)*(.89+.11*lfo(t,.19)),level,0,.115)


# D minor, open fifths. The inner voice moves in smaller steps beneath long
# high common tones. Releases intentionally overlap each scene change.
chords = [
    #      time       bass     inner and upper voices      dynamic
    (-.44,  8.29,     26,       (45,50,53,64),             .94),
    ( 6.46,14.18,     22,       (41,50,57,64),             .86),
    (12.36,19.48,     31,       (43,50,57,58),             .72),
    (17.15,26.24,     29,       (45,50,57,64),             .90),
    (24.40,31.43,     24,       (43,50,55,64),             .57),
    (29.23,36.42,     22,       (41,50,57,62),            1.01),
    (34.22,40.31,     31,       (43,53,57,62),             .69),
    (38.18,46.19,     33,       (45,52,58,62),             .57),
    (44.02,54.05,     26,       (45,50,53,64),            1.15),
]
for start, stop, note, chord, weight in chords:
    pedal(start,stop,note,weight*.72)
    for i, key in enumerate(chord):
        sustain(start+i*.119,stop,key,weight*(.333,.31,.266,.143)[i],
                (.24,-.29,-.12,.315)[i],kind='air' if i==3 else 'bow',
                players=3,attack=(1.68 if i<2 else 2.25),release=1.84)

# A distant, low brass theme with a falling fourth and a chromatic turn.
for start, stop, key, amp in [
    (.02,6.12,50,.46), (4.38,8.29,45,.334), (6.72,12.76,46,.42),
    (13.48,18.42,43,.214), (17.53,22.58,50,.316), (21.05,25.75,52,.263),
    (29.74,35.28,46,.43), (33.95,39.27,43,.269), (40.66,45.52,49,.251),
    (44.73,49.57,50,.49), (48.04,53.79,57,.383)
]:
    sustain(start,stop,key,amp,.058,'horn',players=3,attack=1.57,release=1.57)

# More string sections enter gradually in the reveal, the abyss and the coda.
for start, stop, key, amp in [
    (1.39,8.17,69,.16), (5.97,13.4,65,.14), (11.98,18.65,62,.104),
    (17.58,25.77,69,.107), (23.19,31.15,67,.09), (29.34,36.63,64,.18),
    (33.82,39.84,62,.121), (40.14,46.11,64,.094),
    (44.07,52.9,62,.24), (45.21,53.16,69,.174), (46.66,53.87,76,.097)
]:
    sustain(start,stop,key,amp,-.298,'bow',players=4,attack=2.53,release=2.67)


# Soft, struck bronze and felt. Partial decay times differ and each upper
# mode has a slightly detuned companion, like an imperfect resonating plate.
def chime(start, note, gain, pan):
    t = time(7.7)
    f = hz(note)
    att = 1-np.exp(-53*t)
    tone = np.zeros_like(t)
    for ratio, level, decay in [(1,.81,1.54),(2.003,.39,1.21),(2.991,.19,.57),
                                 (4.175,.113,.43),(5.618,.081,.65),(8.28,.045,.36)]:
        a = TAU*f*ratio*t
        tone += level*np.exp(-t/decay)*(np.sin(a) + .36*np.sin(a*1.00177+.45))
    voice(start,tone*att*curve((7.7-t)/.91),gain,pan,.89)


for t, key, strength, p in [
    (2.12,69,.164,-.28), (4.39,74,.118,.31), (6.49,65,.158,-.05),
    (9.74,64,.164,.25), (11.38,62,.103,-.24),
    (18.89,57,.19,.28), (20.88,62,.134,-.37), (23.02,64,.162,.126),
    (26.11,67,.094,.36), (28.06,62,.077,-.22),
    (31.2,65,.156,.17), (33.46,69,.116,-.33), (36.09,62,.115,.22),
    (39.82,58,.122,-.24), (41.51,57,.149,.27), (43.22,61,.083,-.18),
    (45.42,62,.146,.11), (47.28,69,.175,-.18), (49.51,74,.153,.27),
    (51.16,76,.081,-.32)
]:
    chime(t,key,strength,p)


# Designed mechanical sounds. Leave space between the four main transients.
def boom(start, freq, gain, decay):
    duration = decay*7
    t = time(duration)
    phase = TAU*freq*(t+.093*(1-np.exp(-14*t))+.017*(1-np.exp(-75*t)))
    x = np.sin(phase)+.58*np.sin(1.998*phase+.25)+.21*np.sin(3.045*phase)
    x += .193*wind(t,75,685)*np.exp(-3.1*t)
    voice(start,x*curve(t/.021)*np.exp(-t/decay)*curve((duration-t)/.13),gain,0,.28)


for event in [(.48,36.7,.67,.91), (7.02,43.65,.43,.48),
              (13.02,48.95,.59,.78), (17.97,43.65,.63,.64),
              (24.96,49,.239,.32), (30.01,43.65,.86,.92),
              (35.02,49,.34,.41), (39.01,55,.235,.43),
              (44.99,36.7,.95,1.12)]:
    boom(*event)


def passage(center, duration, level, direction):
    t = time(duration)
    k = t/duration
    env = curve(k/.755) * curve((1-k)/.306)
    slow = wind(t,73,314)
    fast = wind(t,315,4700)
    u = curve((k-.495)/.344)
    phase = TAU*np.cumsum(158-71*u)/SR
    turbine = np.sin(phase)+.51*np.sin(phase*2)+.32*np.sin(phase*4.01)
    x = (.48*slow + .109*fast*env + .28*turbine)*env
    voice(center-.738*duration,x,level,direction*.72*(2*u-1),.29)


for event in [(7,3.54,.296,1),(12.98,4.17,.303,-1),(17.92,2.63,.37,1),
              (24.94,1.61,.156,-1),(29.98,3.18,.332,1),(34.97,2.16,.19,-1),
              (38.79,1.77,.16,1),(44.92,3.21,.357,-1)]:
    passage(*event)


def latch(start, level, p):
    t = time(1.36)
    ton = np.zeros_like(t)
    for f, decay, gain in [(168,.243,1),(257,.11,.73),(416,.21,.42),(671,.08,.51),
                            (1118,.094,.28),(1547,.13,.19),(2879,.09,.08)]:
        ton += np.sin(f*TAU*t)*gain*np.exp(-t/decay)
    ton += .59*wind(t,224,6170)*np.exp(-t/.033)
    voice(start,ton*curve(t/.003)*curve((1.36-t)/.08),level,p,.59)


for event in [(13.16,.121,.32),(17.91,.163,-.17),(18.12,.093,.43),
              (25.17,.069,-.25),(35.09,.076,.24),(39.09,.067,-.25)]:
    latch(*event)

# Low machinery with a band of air, always quieter than the musical layer.
for start, stop, f, gain, p in [(7.11,18.56,121,.066,-.19),(13.1,25.5,91,.079,.26),
                                (18.3,30.1,155,.047,-.36),(29.12,39.61,88,.079,.22),
                                (30,39,173,.053,-.32),(38.85,45.2,111,.036,.25)]:
    length=stop-start
    t=time(length)
    air=wind(t,100,2710)
    x=.51*resonator(air,f,27)+.28*resonator(air,2.007*f,11)+.13*air
    voice(start,x*gate(t,length,.87,1.5)*(.85+.15*lfo(t,.41)),gain,p,.4)


# Diffuse, frequency-dependent hall. The impulse starts after a short
# predelay and has independently scattered early returns on each side.
def hall():
    t = time(5.3)
    ir = np.zeros(len(t))
    for lo,hi,rt60,energy in [(94,536,4.88,.69),(536,2200,3.75,.65),(2200,7700,2.15,.22)]:
        noise = wind(t,lo,hi) * np.exp(-6.908*t/rt60) * curve((t-.026)/.074)
        ir += energy*noise / np.linalg.norm(noise)
    for dt in [.018,.037,.048,.067,.083,.101,.142]:
        ir[round(SR*(dt+rand(-.004,.004)))] += rand(.108,.177)*rng.choice([-1,1])
    return ir


for ch in range(2):
    wet = signal.oaconvolve(.74*send[:,ch]+.39*send[:,1-ch],hall())[:N]
    mix[:,ch] += wet*.91*rms(send[:,ch])/rms(wet)


# Mastering. Remove subsonic energy, keep a coherent low end, then balance
# overall presence for small speakers. Stereo-linked gain preserves placement.
mix = band(mix,31,16800,order=2)
side = (mix[:,0]-mix[:,1])*.5
side_lo = signal.sosfiltfilt(signal.butter(2,119,fs=SR,output='sos'),side)*.84
mix[:,0] -= side_lo
mix[:,1] += side_lo
mix += .17*band(mix,760,5600,order=1)
t = time(DURATION)
mix *= gate(t,DURATION,.64,1.78)[:,None]


def loudness(samples):
    # BS.1770 K weighting and two-stage integrated gating at 48 kHz.
    y = signal.lfilter([1.53512485958697,-2.69169618940638,1.19839281085285],
                       [1,-1.69065929318241,.73248077421585],samples,axis=0)
    y = signal.lfilter([1,-2,1],[1,-1.99004745483398,.99007225036621],y,axis=0)
    blocks = np.mean(np.sum(y*y,axis=1).reshape(-1,SR//10),axis=1)
    power = np.convolve(blocks,np.ones(4)/4,'valid')
    active = power[power > 10**((-70+.691)/10)]
    gated = active[active > np.mean(active)/10]
    return -.691 + 10*np.log10(np.mean(gated))


target=-16.25
mix *= 10**((target-loudness(mix))/20)
for _ in range(2):
    peaks = np.max(np.abs(mix),axis=1)
    hold = ndimage.maximum_filter1d(peaks,size=round(.079*SR))
    control = ndimage.uniform_filter1d(hold,size=round(.047*SR))
    mix *= np.minimum(1,.795/np.maximum(control,1e-12))[:,None]
    mix *= 10**((target-loudness(mix))/20)


def true_peak(stereo):
    return max(np.max(np.abs(signal.resample_poly(c,4,1))) for c in stereo.T)


mix *= min(1.,10**(-1.65/20)/true_peak(mix))
out = Path(__file__).with_name('score.wav')
sf.write(out,mix,SR,subtype='PCM_24')
render, rate = sf.read(out)
assert rate == SR and render.shape == (N,2) and np.isfinite(render).all()
peak=true_peak(render)
assert peak<10**(-1.5/20)
print(f'{out}: {N/SR:.1f} s, {rate} Hz, 24-bit stereo, {loudness(render):.2f} LUFS, '
      f'{20*np.log10(peak):.2f} dBTP, correlation {np.corrcoef(render.T)[0,1]:.3f}')
for a,b in [(0,7),(7,13),(13,18),(18,25),(25,30),(30,35),(35,39),(39,45),(45,54)]:
    print(f'{a:2d}–{b:2d} s: {loudness(render[SR*a:SR*b]):.1f} LUFS')
