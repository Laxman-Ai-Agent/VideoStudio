from pathlib import Path
import sys
sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from studio import default_format


def test_9x16_folder_defaults_to_vertical():
    assert default_format(Path("p/009_x/9x16")) == "9:16"
    assert default_format(Path("p/009_x/9X16")) == "9:16"
    assert default_format(Path("p/009_x/16x9")) == "16:9"
    assert default_format(Path("p/007_topic")) == "16:9"
