import json
from pathlib import Path
import unittest

ROOT = Path(__file__).resolve().parents[1]


class PackageTest(unittest.TestCase):
    def test_catalog_and_package(self):
        package = json.loads((ROOT / "package.json").read_text())
        self.assertTrue((ROOT / package["exports"]["."]).is_file())
        self.assertIn("skills", package["files"])
        catalog = json.loads((ROOT / "skills/index.json").read_text())
        entries = catalog["skills"]
        bundled = {p.parent.name for p in (ROOT / "skills").glob("*/SKILL.md")}
        self.assertEqual({entry["name"] for entry in entries}, bundled)
        self.assertEqual(len(entries), len(bundled))
        for entry in entries:
            self.assertEqual(entry["version"], package["version"])
            self.assertEqual(entry["files"], ["SKILL.md"])
