"""13 Nuclear_Submarine sequences L06-L10 (78.8-141.7 s): Ohio class power, silence + PWR, fuel life, seawater -> RO, electrolysis + scrubbers."""
from seqlib import write

write("ns_l06_ohio", 78.8, "L06 Ohio class (real US Navy photo): one reactor, two turbines, together 35,000 horsepower (as narrated)", r"""
  atmo({ a: .7 });
  shot("R02", { t: 0, d: 4, mv: "pull", a: .25, crop: -8, in: "wipeL", box: [W * .38, H * .1, W * .58, W * .58 * 1500 / 2100], fr: true,
    cat: ["USS OHIO (SSGN 726)", "U.S. NAVY PHOTO · PUBLIC DOMAIN"], until: T(82.2) });
  head("OHIO <b>CLASS</b>", T(78.9), { x: W * .05, y: H * .14, size: 6.4, until: T(82.2) });
  list([["1 <b>Reactor</b>", T(80.2), "n"], ["2 <b>Turbines</b>", T(81.2), "n"]], W * .05, H * .36, { size: 4.4, until: T(82.2) });
  shot("A14", { t: T(82.2), d: 3.4, mv: "spin", in: "iris", z: 2 });
  num(0, 35000, T(83.3), { align: "center", y: H * .36, size: 17, unit: "HP", d: 1.4, c: K.gd, z: 18 });
  te("రెండూ <b>కలిసి</b>", T(82.4), { align: "center", y: H * .18, z: 18 });
  sigwipe(D, { part: "in" });
""")

write("ns_l07_silence", 85.5, "L07 to stay hidden it must be silent: pressurized water reactor keeps the water under huge pressure so it never boils -> no noise", r"""
  atmo({ a: .9, sx: .5, sy: .5 });
  sigwipe(0, { part: "out" });
  shot("A17", { t: 0, d: 4, mv: "push", in: "cut", fx: .45, until: T(89.4) });
  te("ఎవరికీ <b>దొరక్కుండా</b>", T(86.5), { x: W * .55, y: H * .12, c: K.tl, until: T(89.4) });
  head("NO <b>SOUND</b>", T(88.2), { x: W * .55, y: H * .7, size: 8, c: K.tl, until: T(89.4) });
  ring(W * .3, H * .45, T(86.0), { c: K.tl, r: u * 14, n: 3 });
  head("PRESSURIZED WATER <b>REACTOR</b>", T(90.3), { align: "center", y: H * .06, size: 4.6, c: K.cr });
  loop([W * .06, H * .2, W * .88, H * .66], T(89.6), { press: T(93.8), steam: T(97.6), boil: T(95.0) });
  stamp("NO BOILING", W * .3, H * .78, T(95.5), { c: K.yl, size: 4.4, until: T(98.9) });
  te("చప్పుడు <b>ఉండదు</b>", T(97.8), { x: W * .56, y: H * .82, c: K.tl, size: 4.4 });
""")

write("ns_l08_fuel", 99.0, "L08 one uranium load runs 30-40 years; new Columbia class never refuels for the whole life of the submarine", r"""
  atmo({ a: .7 });
  shot("A19", { t: 0, d: 4.4, mv: "rise", in: "fade", until: T(103.2) });
  tag("URANIUM", T(100.2), { x: W * .06, y: H * .1, c: K.cr, until: T(103.2) });
  num(30, 40, T(101.1), { x: W * .06, y: H * .2, size: 18, unit: "YEARS", pre: "30–", d: 1.2, c: K.cr, until: T(103.2) });
  te("ఒక్కసారి <b>నింపితే</b>", T(99.7), { x: W * .06, y: H * .78, until: T(103.2) });
  shot("A01", { t: T(103.2), d: 6.4, mv: "dive", a: .4, in: "split" });
  tag("COMING NEXT", T(103.4), { x: W * .06, y: H * .1, c: K.tl });
  head("COLUMBIA <b>CLASS</b>", T(104.1), { x: W * .06, y: H * .2, size: 7 });
  te("Submarine <b>జీవితకాలం</b> మొత్తం", T(105.8), { x: W * .06, y: H * .64, c: K.gd });
  stamp("REFUEL: NEVER", W * .5, H * .78, T(108.0), { c: K.gd, size: 5 });
""")

write("ns_l09_ro", 109.5, "L09 how do they breathe for 3 months? they turn seawater into air: first reverse osmosis removes the salt through a fine membrane", r"""
  atmo({ a: .8 });
  shot("A25", { t: 0, d: 4.4, mv: "push", in: "iris", until: T(113.9) });
  te("మూడు నెలలు <b>ఊపిరి</b> ఎలా?", T(111.5), { align: "center", y: H * .76, c: K.tl, size: 6, until: T(113.9) });
  shot("A20", { t: T(113.9), d: 5, mv: "dive", a: .4, in: "wipeU", until: T(118.8) });
  head("SEA WATER → <b>AIR</b>", T(114.2), { align: "center", y: H * .42, size: 7.4, c: K.tl, until: T(116.6) });
  te("ముందుగా <b>ఉప్పు</b> తీసేస్తారు", T(116.7), { x: W * .06, y: H * .78, until: T(118.8) });
  shot("A21", { t: T(118.8), d: 8, mv: "drift", in: "fade", z: 2 });
  head("REVERSE <b>OSMOSIS</b>", T(118.9), { x: W * .06, y: H * .07, size: 5.6, c: K.tl, z: 18 });
  ro([W * .18, H * .3, W * .64, H * .5], T(121.2), { push: T(123.5), z: 12 });
  te("సన్నని <b>జల్లెడ</b>", T(121.6), { x: W * .06, y: H * .86, size: 3.8, z: 18, until: T(124.3) });
  te("<b>మంచినీళ్లు</b> బయటకు", T(125.3), { x: W * .55, y: H * .86, size: 3.8, c: K.tl, z: 18 });
""")

write("ns_l10_air", 126.8, "L10 current splits fresh water into hydrogen + oxygen (salt first, else toxic chlorine gas); crew breathes the oxygen, scrubbers take the CO2", r"""
  atmo({ a: .7 });
  shot("A23", { t: 0, d: 4.4, mv: "push", in: "fade", z: 1, until: T(131.0) });
  elec([W * .52, H * .14, W * .42, H * .66], T(126.9), { on: T(127.5), z: 10, until: T(131.0) });
  head("<b>ELECTROLYSIS</b>", T(127.4), { x: W * .05, y: H * .14, size: 6.4, c: K.yl, until: T(131.0) });
  te("కరెంట్ <b>తగిలిస్తే</b>", T(127.8), { x: W * .05, y: H * .32, until: T(131.0) });
  shot("A24", { t: T(131.0), d: 4.8, mv: "push", in: "zoom", until: T(136.4) });
  te("ఉప్పు <b>తీయకుండా</b>?", T(131.1), { x: W * .06, y: H * .1, c: K.yl, until: T(136.4) });
  stamp("TOXIC CHLORINE", W * .08, H * .66, T(133.2), { c: K.red, size: 5.6, until: T(136.4) });
  chips([["SALT OUT FIRST", T(134.8), K.tl]], W * .56, H * .12, W * .4, { size: 2.8, until: T(136.4) });
  shot("A02", { t: T(136.4), d: 5.4, mv: "drift", in: "wipe", until: T(141.8) });
  tag("O2 → CREW", T(136.6), { x: W * .06, y: H * .1, c: K.tl, until: T(141.8) });
  shot("A26", { t: T(138.6), d: 3.4, mv: "push", in: "zoom", box: [W * .52, H * .3, W * .42, W * .42 * 9 / 16], fr: true, z: 12, until: T(141.8) });
  head("CO₂ <b>SCRUBBERS</b>", T(139.9), { x: W * .06, y: H * .7, size: 5.6, c: K.tl, until: T(141.8) });
  te("CO₂ ని <b>పీల్చేస్తాయి</b>", T(140.4), { x: W * .52, y: H * .82, size: 3.8, until: T(141.8) });
""")
