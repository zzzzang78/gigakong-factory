"""src/ 파일을 합쳐 index.html(학생), teacher.html(교사)을 만듭니다. 사용: python3 build.py"""
import re, pathlib
R = pathlib.Path(__file__).parent
src = lambda n: (R/'src'/n).read_text(encoding='utf-8')
version = re.search(r"VERSION = '([^']+)'", src('data.js')).group(1)
HEAD = lambda title, css: f'''<!DOCTYPE html>
<html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{title}</title><link rel="icon" href="img/kong_02_joy.png"><style>{css}</style>
<script src="config.js"></script></head>'''

student = HEAD('기가콩 공방에서 공장까지', src('style.css')) + '''<body>
<div id="login"></div>
<div id="app" class="hide">
 <header id="top"><span class="title">기가콩 공방에서 공장까지</span><span class="day" id="tday"></span><span class="mech" id="tmech"></span>
  <div class="stats" id="tstats"></div><span class="money" id="tmoney"></span>
  <div class="menu"><button onclick="openDex()" title="재료 도감">📖</button><button onclick="openLab()" title="재료 실험실">🧪</button><button onclick="openEndDex()" title="엔딩 도감">🏆</button><button onclick="openShop()" title="공방 꾸미기">🎨</button><button onclick="openClassStats()" title="우리 반 통계">📊</button><button onclick="openHelp()" title="도움말">❔️</button><button onclick="soundBtn()" title="소리 켜기/끄기" id="snd">🔊</button><button onclick="logout()" title="나가기" id="tme"></button></div>
  <span id="save"></span></header>
 <div id="main"><section id="stage"><canvas id="scene"></canvas><div id="dlg"></div></section><aside id="side"></aside></div>
</div>
<div id="modal" class="hide"></div><div id="toast"></div>
<a id="tlink" href="teacher.html">선생님</a>
<script>''' + '\n'.join(src(n) for n in ['data.js','story.js','audio.js','pixel.js','db.js','minigames.js','craft.js','game.js','lab.js']) + '''</script></body></html>'''

teacher = HEAD('선생님 · 기가콩 공방에서 공장까지', src('style.css') + src('teacher.css')) + '''<body>
<div id="tapp"></div><div id="modal" class="hide"></div><div id="toast"></div>
<script>''' + '\n'.join(src(n) for n in ['data.js','db.js','teacher.js']) + '''</script></body></html>'''

(R/'index.html').write_text(student, encoding='utf-8')
(R/'teacher.html').write_text(teacher, encoding='utf-8')
(R/'version.txt').write_text(version, encoding='utf-8')
print('built', version, len(student), len(teacher))
