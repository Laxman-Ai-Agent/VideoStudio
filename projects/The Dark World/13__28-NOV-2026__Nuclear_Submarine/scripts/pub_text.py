"""13 Nuclear_Submarine: publishing text (Telugu + English) used by make_publishing.py. {CHAPTERS} is filled there."""
from pathlib import Path

CH_TITLES = ["3 నెలలు సముద్రం అడుగున 155 మంది", "ఇంధనం నింపాల్సిన పని లేదు: Nuclear Reactor", "రోజులను నిర్ణయించేది ఆహారం",
             "1955 USS Nautilus & North Pole", "Pressure Cooker లాగే: ఆవిరి, Turbines, Ohio Class", None,
             "శబ్దం లేకుండా: Pressurized Water Reactor", "30-40 ఏళ్ల ఇంధనం, Columbia Class", "సముద్రపు నీరు → Reverse Osmosis",
             "Electrolysis: Oxygen, CO2 Scrubbers", "Oxygen Candles & ఒకదాని మీద ఒకటి", "Blue & Gold Crews",
             "USS Pennsylvania 140 రోజులు & లోతు", "రహస్య లోతులు, ఆహారమే లిమిట్", "మీకు ఏది గుర్తొస్తుంది?"]

TITLES = ["Nuclear Submarine లో Oxygen, మంచినీళ్లు ఎలా తయారవుతాయి? in Telugu",
          "ఇంధనం లేకుండా 40 ఏళ్లు! Nuclear Submarine ఎలా పనిచేస్తుంది in Telugu",
          "140 రోజులు సముద్రం అడుగున: Submarine లోపల జీవితం ఎలా? in Telugu"]
REC = TITLES[0]

CREDITS = """USS Nautilus (SSN-571) underway at sea, 1958: U.S. Navy photo, public domain, via Wikimedia Commons (https://commons.wikimedia.org/wiki/File:USS_Nautilus_(SSN-571)_underway_at_sea,_in_1958.jpg).
USS Ohio (SSGN 726): photo by Clifford L. H. Davis, U.S. Navy, public domain, via Wikimedia Commons (https://commons.wikimedia.org/wiki/File:USS_Ohio_(SSGN_726).jpg).
USS Pennsylvania (SSBN-735): U.S. Navy photo, public domain, via Wikimedia Commons (https://commons.wikimedia.org/wiki/File:USS_Pennsylvania_(SSBN-735).jpg).
Typhoon class submarine: U.S. Department of Defense photo, public domain, via Wikimedia Commons (https://commons.wikimedia.org/wiki/File:Typhoon_class_submarine.jpg).
Use of U.S. Navy / DoD imagery does not imply endorsement."""

CREDITS_FILE = ("Image credits (public domain, used in sequences ns_l04_history, ns_l06_ohio, ns_l13_depth)\n\n" + CREDITS +
                "\n\nAI images (30 of A01-A36 used): generated with Z-Image-Turbo (Apache-2.0) on Kaggle. Diagrams: drawn in code for this video. "
                "Music: original synthesized track (clinical_calm). No footage, logos or SFX.\n")

SOURCES_LINE = ("U.S. Navy fact files: Fleet Ballistic Missile Submarines (SSBN), Columbia class · Naval History and Heritage Command: "
                "USS Nautilus (SSN-571) · U.S. Energy Information Administration / World Nuclear Association: Nuclear-powered ships · "
                "U.S. Navy news: USS Pennsylvania 140-day patrol (2014)")

DESC_T = (Path(__file__).with_name("desc.txt")).read_text("utf-8").strip()  # written fresh for this video (no shared blocks)

TAGS = ["nuclear submarine in telugu", "how nuclear submarine works", "submarine telugu", "nuclear reactor telugu",
        "how submarine makes oxygen", "oxygen from sea water", "reverse osmosis telugu", "electrolysis telugu",
        "uss nautilus", "ohio class submarine", "columbia class submarine", "typhoon submarine", "uss pennsylvania 140 days",
        "pressurized water reactor", "life inside submarine", "submarine depth", "telugu science videos", "The Dark World"]
HASHTAGS = ["#NuclearSubmarine", "#TeluguScience", "#Submarine", "#TheDarkWorld", "#సైన్స్"]

THUMB = [{"main": "3 MONTHS UNDERWATER!", "sub": "(final, user's design: Dark_World_Channel/16X9/thumbnail_16x9.jpg)", "highlight": "3 MONTHS", "visual": "presenter right with a shocked face, overgrown submarine underwater, red arrow"},
         {"main": "ఉప్పునీరు → Oxygen", "sub": "Submarine రహస్యం", "highlight": "Oxygen", "visual": "seawater turning into bright oxygen bubbles inside a glass chamber in a submarine"},
         {"main": "40 ఏళ్లు ఇంధనం లేకుండా", "sub": "Nuclear Reactor", "highlight": "40", "visual": "glowing blue reactor core inside a dark steel submarine hull"}]
THUMB_PROMPT = ("Photorealistic cinematic 16:9 image, deep navy ocean. Right two-thirds: a huge black nuclear submarine gliding deep underwater "
                "at a three-quarter angle, a cutaway window in its hull revealing an intense glowing blue reactor core, warm amber light "
                "from inside, sun rays falling from the far surface, floating particles, strong rim light on the hull. Left third: clean "
                "dark empty water for big thumbnail text (added later, not in the image). No text, no letters, no numbers, no flags, "
                "no insignia, no hull numbers, no logos, no watermark.")

PINNED = """140 రోజులు ఎండ తగలకుండా నీళ్ల లోపల ఉండాల్సి వస్తే మీకు ఏది ఎక్కువగా గుర్తొస్తుంది? 👇
మీరు అయితే Submarine crew లో ఉండగలరా? Yes / No చెప్పండి.
Next ఏ machine లోపల science కావాలి? Comments లో చెప్పండి.
ℹ️ Diagrams simple గా చేశా; facts కి sources description లో."""

DISCLAIMER = ("This video is made for educational and informational purposes. It explains in simple terms how nuclear submarines make "
              "power, fresh water and oxygen. The diagrams are simplified illustrations; real designs, power figures and diving depths "
              "differ between classes and are often classified. Some visuals are AI-generated illustrations, not photos of real vessels; "
              "real submarine photos are public-domain U.S. Navy / DoD images.")

PRODUCTS = ["submarine model kit for kids", "water electrolysis science experiment kit", "reverse osmosis water purifier for home",
            "nuclear energy book for beginners", "ocean science book for kids"]

FACEBOOK = """3 నెలలు సూర్యుడు కనిపించకుండా సముద్రం అడుగున 155 మంది! 🌊
✅ ఇంధనం నింపకుండా ఏళ్ల తరబడి నడిచే Nuclear Reactor
✅ సముద్రపు ఉప్పునీటి నుంచే Oxygen, మంచినీళ్లు
👉 USS Pennsylvania ఏకంగా 140 రోజులు పైకి రాలేదు
మీరు అయితే 140 రోజులు నీళ్ల కింద ఉండగలరా? అవును / కాదు 👇
Full video link comments లో 👇
#NuclearSubmarine #TheDarkWorld"""

INSTAGRAM = """3 నెలలు నీళ్ల కింద, గాలి ఎక్కడి నుంచి? 🌊
How a nuclear submarine makes oxygen from sea water, explained in Telugu.
⚛️ Reactor వేడి → ఆవిరి → Turbines → కరెంట్
💧 Reverse Osmosis తో ఉప్పు తీసి మంచినీళ్లు
🫧 Electrolysis తో Oxygen, CO2 Scrubbers
🕳️ 240 మీటర్ల లోతు, అసలు లోతు ఇప్పటికీ రహస్యం
Submarine అంటే ఇష్టం ఉన్న friend కి send చేయండి 📩
Full video link bio లో 🔗
#nuclearsubmarine #submarine #telugusciencefacts #thedarkworld"""
