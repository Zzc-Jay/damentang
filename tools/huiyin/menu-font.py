"""Rebuild the small title-screen subset from the OFL reading font (fonttools, brotli)."""
from pathlib import Path
import re
from fontTools import subset
from fontTools.ttLib import TTFont

root = Path(__file__).resolve().parents[2] / 'damentang' / 'huiyin'
words = '湘南七月十七大门塘回音开始游戏继续查看结局已读章相簿玩法设置一九九八二〇重新加载封面　·/0123456789'
# Include chapter and location labels shown on saved-game menus.
story = (root / 'story.js').read_text(encoding='utf8')
words += story.split('const pictures')[0]
words += ''.join(re.findall(r"^beat\('[^']+',\d+,'[^']+','([^']+)'", story, re.M))
font = TTFont(root / 'type/reading.woff2', recalcTimestamp=False)
options = subset.Options()
options.name_IDs = ['*']
options.name_languages = ['*']
options.layout_features = ['*']
sub = subset.Subsetter(options=options)
sub.populate(text=words)
sub.subset(font)
font.flavor = 'woff2'
font.save(root / 'type/menu.woff2')
print('Menu font:', len(font.getBestCmap()), 'glyphs')
