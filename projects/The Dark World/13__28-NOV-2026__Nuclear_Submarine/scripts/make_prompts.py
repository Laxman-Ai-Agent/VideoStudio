"""13 Nuclear_Submarine: Kaggle Z-Image prompts -> 16x9/work/kaggle_sub.json (ids A01.., out = assets/ai)."""
import json
from pathlib import Path
P = Path(__file__).resolve().parents[1]
STY = ("Photorealistic IMAX documentary photograph, 35mm anamorphic lens, distinct foreground midground and background layers, "
       "volumetric light, rim light, shallow depth of field, deep navy blue shadows with glowing amber highlights, subject large in frame. "
       "No text, no letters, no numbers, no logo, no flag, no insignia, no hull markings, no watermark, no subtitles, no readable screens.")
S = {
 "A01": "A massive black nuclear submarine gliding deep underwater, sunlight rays falling from the far surface above, floating particles in the foreground, dark blue abyss behind",
 "A02": "Narrow cramped corridor inside a submarine, pipes and valves on both walls, a few sailors in navy coveralls walking away, warm amber ceiling lights, foreground pipe out of focus",
 "A03": "Dim submarine control room, sailors seated at dark glowing consoles with blank panels, a periscope column in the midground, red and amber light, faces softly lit",
 "A04": "Indian petrol pump at night, a fuel nozzle filling a lorry tank, diesel drops, sodium lights, foreground nozzle sharp, background trucks blurred",
 "A05": "Cutaway view of a long submarine hull underwater showing a compact glowing nuclear reactor compartment in the middle, blue glow inside steel, engineering illustration style but photoreal",
 "A06": "Macro photo of dark grey ceramic uranium fuel pellets stacked in a metal tray, glowing orange heat haze, tweezers in foreground",
 "A07": "Nuclear reactor core seen from above through deep clear water, fuel assemblies glowing intense Cherenkov blue light, dark steel rim in the foreground",
 "A08": "Narrow submarine storage compartment packed floor to ceiling with food cans, boxes and sacks of rice, a sailor checking stock, warm light",
 "A09": "Tiny submarine galley kitchen, a cook in white apron stirring a big pot, steam rising, steel counters, warm amber light",
 "A10": "Black and white 1950s style photograph of a long early submarine sailing on the open sea surface, white wake, dramatic clouds, film grain",
 "A11": "View from below a thick arctic ice sheet underwater, a dark submarine silhouette passing beneath, pale blue light filtering through cracks in the ice",
 "A12": "A black submarine sail breaking up through thick white arctic ice at the North Pole, ice blocks scattered, snow, cold blue twilight, sailors tiny on top",
 "A13": "Indian kitchen, a steel pressure cooker on a gas stove with blue flame, its weight whistle lifted by a powerful jet of white steam, close-up, dark background",
 "A14": "Huge steam turbine rotor with many curved metal blades in an engine room, polished steel, amber light reflections, macro foreground blades",
 "A15": "Large seven-blade submarine propeller spinning underwater, swirl of bubbles, dark blue water, low angle",
 "A16": "Electric generator in a ship engine room, copper windings and heavy steel housing, cables, amber work light",
 "A17": "Submarine sonar operator wearing headphones in a dark room, listening with eyes closed, soft green glow on face, blank screens",
 "A18": "Silent dark submarine almost invisible in black deep water, faint bioluminescent particles drifting, eerie calm",
 "A19": "Thick heavy steel reactor pressure vessel with massive bolts around its lid, industrial hall, amber rim light",
 "A20": "Seawater rushing through a large metal intake grille underwater, bubbles and particles, dark blue",
 "A21": "Rows of white cylindrical reverse osmosis membrane tubes in a compact water plant, steel pipes, cool light",
 "A22": "Extreme macro of water being forced through a fine porous membrane, clear droplets passing, white salt crystals left behind on the surface",
 "A23": "Laboratory glass tank of water with two metal electrodes, streams of tiny bubbles rising from each electrode, dark background, blue rim light",
 "A24": "Sealed glass flask filled with toxic yellow-green chlorine gas, swirling, hazard mood, dark lab background",
 "A25": "Sailors sleeping in very tight stacked bunks inside a submarine, curtains half open, dim red night light",
 "A26": "Carbon dioxide scrubber machine inside a submarine: metal canisters, pipes and fans in a compact compartment, cool white light",
 "A27": "Chemical oxygen candle canister burning inside a metal generator, bright white-orange glow, sparks, smoke, close-up",
 "A28": "Sailor in navy coveralls drinking a glass of clear water in a cramped submarine mess, warm light",
 "A29": "Two groups of submarine sailors in navy coveralls standing on a pier beside a docked black submarine at dusk, seen from behind",
 "A30": "Sailor hugging his family on a naval base pier at sunset, joyful reunion, soft warm light, faces partly turned away",
 "A31": "Black submarine descending into deep dark ocean, light fading from blue to black, vertical depth, particles",
 "A32": "Very tall skyscraper tower at night seen from the ground, many floors lit, dramatic upward perspective",
 "A33": "Gigantic wide submarine surfaced in an icy northern sea, grey sky, ice floes, enormous scale, no markings",
 "A34": "Closed plain dark folder sealed with red wax on a dark wooden desk under a single lamp, secret mood, no writing",
 "A35": "Black submarine returning to harbour on the surface at dawn, seagulls, calm golden water, tugboat",
 "A36": "Bright sunlight and blue sky above the sea surface seen from just under the water, sun rays piercing the waves",
}
items = [{"id": k, "aspect_ratio": "16:9", "prompt": f"{v}. {STY}", "name": k, "out": str(P / "assets" / "ai")} for k, v in S.items()]
f = P / "16x9" / "work" / "kaggle_sub.json"; f.parent.mkdir(exist_ok=True); f.write_text(json.dumps(items, indent=1), "utf-8"); print(len(items), f)
