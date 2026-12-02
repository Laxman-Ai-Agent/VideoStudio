"""Epic documentary manifest (Mythology series): the SceneItem / VideoProjectManifest schema of the epic spec, the locked
character DNA anchors and the 6-part image-prompt rules. ISOLATED extension: the core pipeline (pipeline/contracts.py) does not
import it; tools/epic/scenes.py turns a manifest into an ordinary work/scenes.json of epic_scene templates (kit epic_kit).
File: <fmt>/work/epic.json (EPIC_SCHEMA_VERSION)."""
from __future__ import annotations

import re
from typing import Literal, Optional

from pydantic import BaseModel, Field, model_validator

EPIC_SCHEMA_VERSION = 1
SupportedLanguage = Literal["te", "en"]
LayoutType = Literal["fullscreen_parallax", "split_screen_vertical", "split_screen_diagonal", "floating_card_left",
                     "floating_card_right", "three_card_sequence", "map_callout"]
CameraMotion = Literal["zoom_in_slow", "zoom_out_slow", "pan_left_to_right", "pan_right_to_left", "ken_burns_dramatic"]
AtmosphereType = Literal["fire_embers", "golden_dust", "mist_fog", "rain_sparks", "none"]
SfxCueType = Literal["whoosh_soft", "whoosh_heavy", "war_drum_hit", "bow_twang", "sword_clash", "divine_chime", "none"]
TransitionType = Literal["cross_dissolve", "golden_flash", "impact_shake", "none"]

FOOTER = ("unified hyper-realistic cinematic 3D epic animation style, Unreal Engine 5 cinematic lighting, 8k resolution, "
          "completely text-free, no letters, no symbols, no watermarks.")
DNA = {
    "RAMA": "25-year-old athletic muscular Indian prince Rama with calm radiant lotus eyes, sharp noble jawline, dark tied-up hair with a tall "
            "jeweled golden crown, warm golden-brown skin, wearing royal saffron and crimson silk dhoti, ornate golden armlets, carrying a grand celestial golden bow",
    "SITA": "graceful 23-year-old Indian princess Sita with serene expressive lotus eyes, long dark braided hair adorned with white jasmine flowers, "
            "wearing a rich saffron-gold silk saree with intricate traditional border and delicate antique gold jewelry",
    "LAKSHMANA": "24-year-old athletic muscular Indian warrior Lakshmana with fierce determined eyes, sharp jawline, dark hair tied in a warrior bun with "
                 "a golden headband, wearing saffron and crimson warrior silk attire, ornate gold-embroidered chest armor, quiver of arrows on back",
    "HANUMAN": "powerful towering muscular Vanara warrior Hanuman with noble fierce simian features, thick golden-brown fur, glowing devoted eyes, wearing "
               "an ornate golden crown, sacred thread, heavy golden necklace, and royal silk loincloth, holding a massive golden mace",
    "RAVANA": "towering imposing muscular ten-headed demon king Ravana with a fierce central royal face and nine flanking faces, glowing amber-red eyes, "
              "thick dark mustache, towering intricate golden crowns, heavy dark obsidian and gold armor over deep maroon silk attire",
    "KRISHNA": "radiant 28-year-old athletic dark-azure skinned Lord Krishna with compassionate mesmerizing eyes, enigmatic serene smile, dark curly hair "
               "topped with a luminous peacock feather and golden diadem, wearing vibrant yellow pitambara silk dhoti and sacred kaustubha jewel",
    "ARJUNA": "27-year-old broad-shouldered athletic warrior prince Arjuna with focused piercing eyes, sharp jawline, dark hair tied with a royal golden "
              "fillet, wearing intricate silver-and-gold chest armor over deep blue silk attire, wielding the divine Gandiva bow",
    # series addition (not in the spec's list): the Jatayu episode's hero
    "JATAYU": "colossal ancient divine vulture-king Jatayu with vast bronze-and-gold feathered wings, a noble white-feathered head, sharp hooked golden beak "
              "and wise fierce amber eyes, an ornate golden ornament on his brow",
}
FRAMING = {"floating_card_left": "rule of thirds, subject positioned on the right with clean dark negative space on the left",
           "floating_card_right": "rule of thirds, subject positioned on the left with clean negative space on the right"}
DEPTH = "distinct foreground, midground, and softly blurred background for 2.5D parallax depth"
ANGLES = ("shot", "close-up", "angle", "view")


def prompt(angle: str, characters: list[str], action: str, environment: str, lighting: str, layout: str = "fullscreen_parallax") -> str:
    """The 6-part image prompt: [angle + framing + depth] [character DNA] [one action] [environment] [lighting] [fixed footer]."""
    p1 = ", ".join(x for x in (angle, FRAMING.get(layout, ""), DEPTH) if x)
    p2 = " and ".join(DNA[c] for c in characters)
    return ". ".join(x.strip().rstrip(".") for x in (p1, p2, action, environment, lighting) if x.strip()) + ". " + FOOTER


def check_prompt(text: str, layout: str = "fullscreen_parallax") -> list[str]:
    """Problems with an imagePrompt (empty list = follows the 6-part rules)."""
    bad = []
    if not text.endswith(FOOTER):
        bad.append("does not end with the fixed style footer")
    if re.search(r"\bor\b", text, re.I):
        bad.append('uses the word "or" (one definitive action only)')
    if not any(a in text.split(".")[0].lower() for a in ANGLES):
        bad.append("part 1 has no camera angle / shot")
    if DEPTH not in text:
        bad.append("no layered-depth request")
    if layout in FRAMING and FRAMING[layout] not in text:
        bad.append(f"framing for {layout} missing")
    for name, anchor in DNA.items():  # a recurring character is never just a name
        if re.search(rf"\b{name}\b", text, re.I) and anchor not in text:
            bad.append(f"{name.title()} without the locked DNA anchor")
    return bad


class WordTimestamp(BaseModel):
    word: str
    start: float
    end: float
    isKeyword: bool = False


class KineticStatOrBullet(BaseModel):
    label: str
    value: Optional[float] = None
    suffix: Optional[str] = None
    bulletText: Optional[str] = None


class MapCoordinate(BaseModel):
    fromLabel: str
    toLabel: str
    fromX: float = Field(ge=0, le=100)
    fromY: float = Field(ge=0, le=100)
    toX: float = Field(ge=0, le=100)
    toY: float = Field(ge=0, le=100)


class SceneItem(BaseModel):
    sceneId: int
    startTime: float
    endTime: float
    durationInSeconds: float
    language: SupportedLanguage
    chapterTitle: str
    lowerThirdTitle: Optional[str] = None
    lowerThirdSubtitle: Optional[str] = None
    layoutType: LayoutType
    cameraMotion: CameraMotion
    atmosphereEffect: AtmosphereType
    primaryImagePath: str
    secondaryImagePath: Optional[str] = None
    tertiaryImagePath: Optional[str] = None
    highlightPoints: list[KineticStatOrBullet] = []
    mapData: Optional[MapCoordinate] = None
    sfxCue: SfxCueType
    transitionIn: Optional[TransitionType] = None  # series addition; default comes from sfxCue (ep2.js render)
    imagePrompt: str
    words: list[WordTimestamp] = []  # absolute narration seconds

    @model_validator(mode="after")
    def _layout_needs(self):
        if self.layoutType.startswith("split_screen") and not self.secondaryImagePath:
            raise ValueError(f"scene {self.sceneId}: {self.layoutType} needs secondaryImagePath")
        if self.layoutType == "map_callout" and not self.mapData:
            raise ValueError(f"scene {self.sceneId}: map_callout needs mapData")
        if abs(self.endTime - self.startTime - self.durationInSeconds) > .02:
            raise ValueError(f"scene {self.sceneId}: durationInSeconds != endTime - startTime")
        return self


class VideoProjectManifest(BaseModel):
    schema_version: int = EPIC_SCHEMA_VERSION
    projectId: str
    seriesName: Literal["Ramayana", "Mahabharata"]
    episodeNumber: int
    language: SupportedLanguage
    audioTrackPath: str
    bgmTrackPath: str
    totalDurationInSeconds: float
    fps: Literal[30] = 30
    width: Literal[1920] = 1920
    height: Literal[1080] = 1080
    scenes: list[SceneItem]

    @model_validator(mode="after")
    def _timeline(self):
        for a, b in zip(self.scenes, self.scenes[1:]):
            if abs(a.endTime - b.startTime) > .02:
                raise ValueError(f"gap or overlap between scenes {a.sceneId} and {b.sceneId}")
        for s in self.scenes:
            if s.language != self.language:
                raise ValueError(f"scene {s.sceneId} language {s.language} != manifest {self.language}")
        return self
