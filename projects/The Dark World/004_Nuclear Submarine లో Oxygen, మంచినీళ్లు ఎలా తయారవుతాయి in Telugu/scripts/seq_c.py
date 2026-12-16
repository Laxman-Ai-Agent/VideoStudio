"""13 Nuclear_Submarine sequences L11-L15 (141.7-218.2 s): oxygen candles + chain, Blue/Gold crews + small machines, Pennsylvania + depth, secret + food, end."""
from seqlib import write

write("ns_l11_chain", 141.7, "L11 oxygen candles for power cuts, drinking water from the same fresh water; everything depends on the next: reactor -> power -> seawater -> air + water", r"""
  atmo({ a: .7 });
  shot("A27", { t: 0, d: 3.4, mv: "push", in: "iris", until: T(144.8) });
  head("OXYGEN <b>CANDLES</b>", T(143.3), { x: W * .06, y: H * .72, size: 6.4, c: K.gd, until: T(144.8) });
  te("కరెంట్ <b>పోయినప్పుడు</b>", T(141.9), { x: W * .06, y: H * .1, c: K.red, until: T(144.8) });
  shot("A28", { t: T(144.8), d: 2.6, mv: "push", in: "wipe", until: T(147.3) });
  te("తాగే <b>నీళ్లు</b> కూడా", T(144.9), { x: W * .06, y: H * .78, c: K.tl, until: T(147.3) });
  shot("A05", { t: T(147.3), d: 8.6, mv: "pull", a: .5, in: "fade", z: 1 });
  head("ONE DEPENDS ON <b>ANOTHER</b>", T(147.4), { align: "center", y: H * .12, size: 5.4 });
  chain([["A07", "REACTOR", T(150.3), K.cr], ["A16", "POWER", T(150.8), K.yl], ["A20", "SEA WATER", T(152.5), K.tl], ["A23", "AIR (O₂)", T(153.3), K.tl], ["A28", "DRINKING WATER", T(154.2), K.tl]],
    H * .34, T(150.3), { w: W * .168, h: W * .168 * 1.05 });
  te("ఒకదాని మీద <b>ఒకటి</b>", T(148.4), { align: "center", y: H * .8, size: 4.6 });
""")

write("ns_l12_crews", 155.7, "L12 Ohio class runs Blue and Gold crews: one at sea 3 months, the other rests ashore; the small air machines matter more than the reactor", r"""
  atmo({ a: .7 });
  shot("A29", { t: 0, d: 7.4, mv: "drift", in: "fade", z: 1, until: T(163.0) });
  head("BLUE & <b>GOLD</b>", T(156.9), { align: "center", y: H * .06, size: 6.4, c: K.yl, until: T(163.0) });
  crews([W * .14, H * .22, W * .72, H * .6], T(157.0), { swap: T(161.0), z: 10, until: T(163.0) });
  te("ఒక టీమ్ <b>సముద్రంలో</b>, ఇంకో టీమ్ <b>ఒడ్డున</b>", T(159.4), { align: "center", y: H * .84, size: 4, until: T(163.0) });
  shot("A07", { t: T(163.0), d: 5.4, mv: "pull", in: "wipe", box: [W * .04, H * .22, W * .3, W * .3 * 9 / 16], fr: true, z: 8, until: T(168.4) });
  tag("BIG REACTOR", T(164.2), { x: W * .04, y: H * .12, c: K.cr, until: T(168.4) });
  shot("A21", { t: T(165.2), d: 3.6, mv: "push", in: "zoom", box: [W * .38, H * .1, W * .58, W * .58 * 9 / 16], fr: true, z: 9, until: T(168.4) });
  head("THE REAL <b>HEROES</b>", T(166.8), { x: W * .4, y: H * .78, size: 5.4, c: K.tl, until: T(168.4) });
  shot("A25", { t: T(168.4), d: 3.8, mv: "push", in: "fade", z: 2 });
  stamp("1 MINUTE", W * .58, H * .12, T(168.8), { c: K.red, size: 6 });
  num(0, 150, T(170.4), { x: W * .06, y: H * .12, unit: "PEOPLE", d: .8, c: K.ink });
  te("<b>ఊపిరి</b> ఆడదు", T(171.2), { x: W * .06, y: H * .78, c: K.red, size: 6 });
  sigwipe(D, { part: "in" });
""")

write("ns_l13_depth", 172.1, "L13 2014 USS Pennsylvania (real US Navy photo) stayed 140 days (~5 months) submerged; usual depth ~240 m = an 80-floor building; Typhoon (real photo) said to reach 400 m", r"""
  atmo({ a: .7 });
  sigwipe(0, { part: "out" });
  shot("R03", { t: 0, d: 4, mv: "pull", a: .25, crop: -8, in: "cut", box: [W * .04, H * .12, W * .5, W * .5 * 1230 / 1920], fr: true,
    cat: ["USS PENNSYLVANIA (SSBN-735)", "U.S. NAVY PHOTO · PUBLIC DOMAIN"], until: T(181.0) });
  num(2000, 2014, T(172.2), { x: W * .58, y: H * .1, size: 10, fmt: (v) => String(Math.round(v)), d: .9, c: K.tl, until: T(181.0) });
  num(0, 140, T(175.6), { x: W * .58, y: H * .3, size: 16, unit: "DAYS", d: 1.2, c: K.gd, until: T(181.0) });
  te("దాదాపు <b>5 నెలలు</b>", T(177.4), { x: W * .58, y: H * .56, c: K.gd, until: T(181.0) });
  days([W * .06, H * .8, W * .88, H * .045], 140, T(176.0), { max: 150, d: 2.4, until: T(181.0), marks: [[90, "90", K.ink, T(177.0)], [140, "<b>140</b>", K.gd, T(178.4)]] });
  const DP = depth([W * .04, H * .04, W * .5, H * .92], T(181.1), { max: 450, tower: [240, T(187.0)], sub: [240, T(184.6), 2.2],
    marks: [[240, "<b>240</b> M", K.gd, T(185.2)], [400, "<b>400</b> M · TYPHOON", K.red, T(191.8)]] });
  te("ఎంత <b>లోతుకు</b>?", T(181.4), { x: W * .58, y: H * .1, c: K.tl, until: T(189.3) });
  head("<b>80</b> FLOORS DEEP", T(187.2), { x: W * .58, y: H * .3, size: 5.4, c: K.yl, until: T(189.3) });
  shot("R04", { t: T(189.3), d: 4.6, mv: "pull", a: .25, crop: -8, in: "wipeL", box: [W * .58, H * .14, W * .38, W * .38 * 1447 / 1920], fr: true,
    cat: ["TYPHOON CLASS", "U.S. DoD PHOTO · PUBLIC DOMAIN"] });
  tag("RUSSIA", T(189.4), { x: W * .58, y: H * .62, c: K.red });
  te("<b>400</b> మీటర్లు అంటారు", T(192.0), { x: W * .58, y: H * .72, c: K.red, size: 4.2 });
""")

write("ns_l14_secret", 193.9, "L14 the real depths are a secret no country tells; no fear of fuel or air running out; only when the food runs out do they come back", r"""
  atmo({ a: .7 });
  shot("A34", { t: 0, d: 6.4, mv: "push", in: "fade", until: T(200.3) });
  te("ఖచ్చితంగా <b>ఎంత</b>?", T(194.9), { x: W * .06, y: H * .1, until: T(200.3) });
  stamp("CLASSIFIED", W * .5, H * .62, T(198.7), { c: K.red, size: 7, until: T(200.3) });
  te("ఏ దేశమూ <b>చెప్పదు</b>", T(196.8), { x: W * .06, y: H * .24, c: K.red, until: T(200.3) });
  shot("A18", { t: T(200.3), d: 3.6, mv: "drift", in: "wipe", until: T(203.8) });
  list([["ఇంధనం భయం <b>లేదు</b>", T(200.5), true], ["గాలి దిగులు <b>లేదు</b>", T(202.1), true]], W * .06, H * .3, { size: 4.6, until: T(203.8) });
  shot("A08", { t: T(203.8), d: 2.6, mv: "push", in: "iris", until: T(206.2) });
  head("ONLY THE <b>FOOD</b>", T(204.9), { x: W * .06, y: H * .72, size: 6.4, c: K.gd, until: T(206.2) });
  shot("A35", { t: T(206.2), d: 1.8, mv: "pull", in: "fade" });
  te("మళ్లీ <b>ఒడ్డుకు</b>", T(206.3), { x: W * .06, y: H * .78, c: K.gd });
""")

write("ns_l15_end", 207.3, "L15 subscribe to The Dark World; question: 140 days without sunlight, what would you miss most? comment", r"""
  atmo({ a: .9 });
  shot("A01", { t: 0, d: 4.4, mv: "pull", in: "fade", until: T(211.6) });
  head("THE DARK <b>WORLD</b>", T(209.6), { align: "center", y: H * .38, size: 8 , until: T(211.6) });
  chips([["SUBSCRIBE", T(210.4), K.red]], W * .42, H * .58, W * .3, { size: 3.4, until: T(211.6) });
  shot("A36", { t: T(211.6), d: 6.8, mv: "rise", in: "wipeU" });
  num(0, 140, T(212.2), { align: "center", y: H * .14, size: 15, unit: "DAYS", d: 1, c: K.gd });
  te("<b>ఎండ</b> తగలకుండా", T(213.1), { align: "center", y: H * .5, size: 5 });
  te("మీకు ఏది ఎక్కువగా <b>గుర్తొస్తుంది</b>?", T(215.4), { align: "center", y: H * .66, size: 5, c: K.tl });
  tag("COMMENT BELOW", T(217.3), { align: "center", y: H * .84, c: K.gd });
""")
