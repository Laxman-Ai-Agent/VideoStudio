"""13 Nuclear_Submarine sequences L01-L05 (0-78.8 s): hook, power plant, food decides, Nautilus history, steam chain."""
from seqlib import write


write("ns_l01_hook", 0.0, "L01 three months without outside air or sun, 155 people in a steel tube under the sea; yet air, water, power never stop; how?", r"""
  atmo({ a: .8 });
  shot("A01", { t: 0, d: 4.4, mv: "dive", a: .5, in: "fade", until: T(4.2) });
  num(0, 3, T(0.1), { x: W * .06, y: H * .1, unit: "MONTHS", d: .8, until: T(4.0) });
  tag("NO OUTSIDE AIR", T(1.2), { x: W * .06, y: H * .42, c: K.tl, until: T(4.0) });
  tag("NO SUNLIGHT", T(2.3), { x: W * .06, y: H * .5, c: K.yl, until: T(4.0) });
  shot("A02", { t: T(4.0), d: 3.2, mv: "push", in: "iris", fx: .5, until: T(7.2) });
  head("A <b>STEEL TUBE</b>", T(4.0), { x: W * .06, y: H * .62, size: 7, until: T(7.2) });
  num(0, 155, T(4.7), { x: W * .06, y: H * .1, unit: "PEOPLE", d: 1.2, until: T(7.2) });
  te("సముద్రం <b>అడుగున</b>", T(5.9), { x: W * .06, y: H * .82, c: K.tl, until: T(7.2) });
  shot("A31", { t: T(7.2), d: 1.8, mv: "sink", in: "fade", until: T(8.9) });
  te("వినడానికే <b>భయంగా</b>", T(7.3), { align: "center", y: H * .44, c: K.red, size: 6.4, until: T(8.8) });
  shot("A03", { t: T(8.9), d: 6.6, mv: "drift", in: "wipe", fx: .5 });
  te("గొట్టం <b>లోపల</b>", T(9.3), { x: W * .06, y: H * .1, until: T(10.9) });
  chips([["AIR", T(11.2), K.tl], ["WATER", T(12.2), K.cr], ["POWER", T(13.5), K.gd]], W * .06, H * .78, W * .8, { size: 3.4 });
  stamp("NON-STOP", W * .62, H * .1, T(14.3), { c: K.gd, size: 5.4, until: T(15.4) });
  shot("A18", { t: T(15.4), d: 3.6, mv: "push", in: "fade", z: 20 });
  head("MADE <b>UNDERWATER?</b>", T(16.4), { align: "center", y: H * .42, size: 6.4, z: 22 });
  te("బయటి సాయం <b>లేకుండా</b>", T(15.6), { align: "center", y: H * .62, z: 22 });
  sigwipe(D, { part: "in" });
""")

write("ns_l02_power", 18.9, "L02 no diesel refuelling: a small nuclear power plant inside, uranium in the reactor makes huge heat, one load runs for years", r"""
  atmo({ a: .7 });
  sigwipe(0, { part: "out" });
  shot("A04", { t: 0, d: 3.4, mv: "push", a: .5, crop: 40, fx: .62, fy: .78, in: "cut", until: T(22.7) });
  te("మామూలు బండ్లకు <b>డీజిల్</b>", T(19.4), { x: W * .06, y: H * .1, c: K.yl, until: T(22.7) });
  stamp("NO REFUEL", W * .56, H * .62, T(22.0), { c: K.red, size: 6, until: T(22.7) });
  shot("A05", { t: T(22.7), d: 3.4, mv: "push", in: "split", until: T(26.2) });
  head("NUCLEAR <b>SUBMARINE</b>", T(22.8), { x: W * .06, y: H * .08, size: 5.4, until: T(26.2) });
  head("A SMALL <b>POWER PLANT</b>", T(24.4), { x: W * .06, y: H * .78, size: 4.6, c: K.cr, until: T(26.2) });
  shot("A07", { t: T(26.2), d: 4, mv: "dive", a: .35, in: "iris", c: K.cr });
  tag("REACTOR", T(26.6), { x: W * .06, y: H * .1, c: K.cr });
  shot("A06", { t: T(27.4), d: 3, mv: "push", in: "zoom", box: [W * .58, H * .14, W * .36, H * .36], fr: true, z: 12, until: T(30.0) });
  callout(W * .62, H * .5, -W * .06, H * .1, "URANIUM", T(27.8), { c: K.cr, until: T(30.0) });
  te("విపరీతమైన <b>వేడి</b>", T(28.5), { x: W * .06, y: H * .78, c: K.gd, until: T(30.0) });
  head("ONE LOAD OF <b>FUEL</b>", T(30.0), { x: W * .06, y: H * .6, size: 5.6, c: K.cr });
  te("ఏళ్ల తరబడి <b>నాన్‌స్టాప్</b>", T(31.6), { x: W * .06, y: H * .78, c: K.gd });
  flash(T(30.0), .5, "#8fd0ff");
""")

write("ns_l03_food", 33.3, "L03 so fuel does not decide the days under water, food for the people does; 70 to 90 days without surfacing", r"""
  atmo({ a: .8 });
  shot("A01", { t: 0, d: 3.8, mv: "panR", in: "fade", until: T(37.0) });
  te("ఎన్ని రోజులు ఉండగలదో", T(33.9), { x: W * .06, y: H * .1, until: T(37.0) });
  head("NOT THE <b>FUEL</b>", T(35.9), { x: W * .06, y: H * .7, size: 6, c: K.cr, until: T(37.0) });
  shot("A08", { t: T(37.0), d: 3.4, mv: "push", in: "wipe" });
  head("IT'S THE <b>FOOD</b>", T(38.4), { x: W * .06, y: H * .1, size: 7.4, c: K.gd, until: T(40.3) });
  te("సరిపడా <b>ఆహారం</b>", T(38.6), { x: W * .06, y: H * .32, until: T(40.3) });
  shot("A31", { t: T(40.3), d: 4.3, mv: "sink", in: "split", z: 6 });
  te("ఒక్కసారి నీళ్లలోకి <b>దిగితే</b>", T(40.4), { x: W * .06, y: H * .1, c: K.tl, z: 18 });
  days([W * .08, H * .5, W * .84, H * .05], 90, T(41.6), { max: 100, d: 1.4, z: 16, marks: [[70, "<b>70</b>", K.yl, T(41.8)], [90, "<b>90</b> DAYS", K.gd, T(42.5)]] });
  stamp("NO SURFACING", W * .3, H * .66, T(43.4), { c: K.red, size: 5.4 });
  sigwipe(D, { part: "in" });
""")

write("ns_l04_history", 44.4, "L04 1955: USS Nautilus, the first nuclear submarine (real US Navy photo); three years later under the Arctic ice to the North Pole", r"""
  atmo({ a: .7 });
  sigwipe(0, { part: "out" });
  shot("A10", { t: 0, d: 3.4, mv: "panR", in: "cut", until: T(47.3) });
  num(1900, 1955, T(45.4), { align: "center", y: H * .34, size: 20, fmt: (v) => String(Math.round(v)), d: 1.1, c: K.gd, until: T(47.3) });
  tag("WHERE IT BEGAN", T(44.6), { align: "center", y: H * .2, until: T(47.3) });
  shot("R01", { t: T(47.3), d: 5.2, mv: "pull", a: .25, crop: -8, in: "wipe", box: [W * .05, H * .14, W * .56, W * .56 * 478 / 768], fr: true,
    cat: ["USS NAUTILUS (SSN-571)", "U.S. NAVY PHOTO · PUBLIC DOMAIN"], until: T(52.4) });
  tag("USA", T(48.0), { x: W * .65, y: H * .18, c: K.tl, until: T(52.4) });
  head("USS <b>NAUTILUS</b>", T(49.1), { x: W * .65, y: H * .3, size: 5.2, until: T(52.4) });
  te("మొదటి <b>Nuclear</b> Submarine", T(50.3), { x: W * .64, y: H * .48, size: 4, c: K.cr, until: T(52.4) });
  shot("A11", { t: T(52.4), d: 5.6, mv: "drift", in: "fade", z: 2 });
  num(1955, 1958, T(52.5), { x: W * .06, y: H * .08, size: 11, fmt: (v) => String(Math.round(v)), d: 1, c: K.tl });
  route([W * .52, H * .06, W * .44, H * .86], T(53.4), { go: T(53.9), d: 3, z: 10 });
  te("Arctic మంచు <b>కింద</b>", T(54.2), { x: W * .06, y: H * .76, c: K.tl });
  flash(T(57.2), .4, "#ffffff");
""")

write("ns_l05_steam", 57.9, "L05 pressure cooker steam lifts the whistle; same here: reactor heat boils water, steam spins turbines -> propeller + generators", r"""
  atmo({ a: .7, sonar: false });
  shot("A13", { t: 0, d: 5.6, mv: "push", in: "fade", fx: .55, fy: .4, until: T(63.6) });
  tag("PRESSURE COOKER", T(58.6), { x: W * .06, y: H * .1, c: K.gd, until: T(63.6) });
  callout(W * .52, H * .3, W * .14, -H * .1, "STEAM LIFTS IT", T(60.0), { c: K.gd, until: T(63.6) });
  head("SAME <b>IDEA</b>", T(61.6), { x: W * .06, y: H * .74, size: 7, c: K.gd, until: T(63.6) });
  const HU = hull([W * .03, H * .16, W * .94, H * .62], T(63.5), { on: { reactor: T(64.2), steam: T(68.9), turbine: T(70.8), prop: T(74.3), gen: T(76.4) } });
  te("Reactor <b>వేడి</b> → నీరు <b>మరిగి</b>", T(65.3), { x: W * .06, y: H * .05, c: K.cr, size: 4.6, until: T(68.6) });
  te("<b>ఆవిరి</b> → Turbines <b>గిర్రున</b>", T(68.9), { x: W * .06, y: H * .05, c: K.gd, size: 4.6, until: T(72.5) });
  te("ఒకవైపు Submarine <b>ముందుకు</b>", T(73.9), { x: W * .06, y: H * .05, c: K.gd, size: 4.6, until: T(75.7) });
  te("ఇంకోవైపు <b>కరెంట్</b>", T(75.8), { x: W * .06, y: H * .05, c: K.yl, size: 4.6 });
  shot("A14", { t: T(70.8), d: 2, mv: "spin", in: "zoom", box: [W * .66, H * .8, W * .14, W * .14 * 9 / 16], fr: true, z: 14, until: T(72.7) });
  shot("A15", { t: T(74.0), d: 2, mv: "spin", in: "zoom", box: [W * .82, H * .8, W * .14, W * .14 * 9 / 16], fr: true, z: 14, until: T(75.8) });
  shot("A16", { t: T(76.4), d: 2.4, mv: "push", in: "zoom", box: [W * .66, H * .8, W * .14, W * .14 * 9 / 16], fr: true, z: 14 });
  cam(T(64), 14, { scale: 1.04 });
""")
