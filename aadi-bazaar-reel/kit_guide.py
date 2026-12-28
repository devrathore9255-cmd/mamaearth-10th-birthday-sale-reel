"""Hinglish guide for the kit: work/vnkit/guide.html"""
import json,html
J=json.load(open('work/vnkit/kit.json')); f=lambda s:f'{s:.2f}'
nm=lambda x:html.escape(x.rsplit('.',1)[0])
C=''.join(f"<tr><td>{nm(c['file'])}</td><td>{f(c['t0'])}</td><td>{f(c['d'])}</td></tr>" for c in J['clips'])
T=''.join(f"<tr><td>{nm(x['file'])}</td><td>{f(x['a'])}</td><td>{f(x['b'])}</td></tr>" for x in J['text'])
open('work/vnkit/guide.html','w').write(f'''<!doctype html><meta charset=utf-8><style>
@page{{size:A4;margin:16mm 15mm}}body{{font:11.5pt/1.5 "Noto Sans","DejaVu Sans",Arial,sans-serif;color:#1c1c1c;margin:0}}
h1{{font-size:21pt;margin:0 0 2mm;color:#b8094f}}h2{{font-size:14pt;margin:7mm 0 2mm;color:#b8094f;break-after:avoid}}ol,ul{{margin:0;padding-left:6mm}}li{{margin:1.2mm 0}}
table{{border-collapse:collapse;width:100%;font-size:9.5pt;line-height:1.3}}th,td{{text-align:left;padding:1.05mm 2mm;border-bottom:1px solid #ddd}}td+td,th+th{{text-align:right;font-variant-numeric:tabular-nums}}
.p{{break-before:page}}.c{{display:grid;grid-template-columns:1fr 1fr;gap:9mm;align-items:start}}</style>
<h1>Aadi Bazaar Reel: CapCut aur VN guide</h1><p>Reel: 9:16, 30 fps, {f(J['total'])} second. Pehle zip ko computer ya phone par Extract / Unzip kar lena.</p>
<h2>CapCut, Windows computer par (project apne aap banta hai)</h2><ol>
<li>CapCut poora band karo.</li><li>Unzip kiye folder mein <b>INSTALL_CapCut_Windows</b> par double click karo. Windows warning de to "More info", phir "Run anyway".</li>
<li>"Done" likha aaye to CapCut kholo. Projects mein <b>Aadi_Bazaar_Reel</b> dikhega. Na dikhe to CapCut ek baar band karke kholo.</li>
<li>Agar "Media not found" aaye, to "Link media" se yahi folder chuno.</li></ol>
<p>Agar project na khule to neeche wala VN tareeka CapCut mein bhi chalta hai, phone aur computer dono par.</p>
<h2>VN mein project banana</h2><ol>
<li>New Project banao, ratio <b>9:16</b>.</li><li><b>1_Clips</b> ki sab 35 clips number ke order mein daalo (01 se 35). Clips pehle se sahi length par kati hain, inhe trim mat karna.</li>
<li><b>3_Audio</b> se <b>1_Full_Audio</b> ko 0 second par lagao. Song badalna ho to iski jagah <b>2_Sirf_Voice</b> lagao aur apna song alag se daalo.</li>
<li><b>2_Text_PNG</b> se <b>00_Banner_Date_Address</b> ko upar wali layer (overlay / picture) mein daalo, poori screen par failao aur shuru se end tak rakho.</li>
<li>Baaki text PNG bhi poori screen par failao. Time agle page ki table mein hai.</li>
<li>Total {f(J['total'])} second aana chahiye. Transition lagane se length badal sakti hai, isliye baad mein awaaz ka sync check karna.</li></ol>
<h2>VN Code nikalna</h2><ol><li>VN mein project kholo, <b>[...]</b> button, phir <b>Create Template</b>.</li><li>Naam aur cover daalo, permission chuno, Publish karo.</li>
<li>Template kholo, <b>Share</b>, phir <b>VN Code</b>. QR code save ya share karo.</li></ol><p>VN ke version ke hisab se button ke naam thode alag ho sakte hain.</p>
<div class=p></div><h2 style="margin-top:0">Time table (second mein)</h2><div class=c><table><tr><th>Clip</th><th>Shuru</th><th>Length</th></tr>{C}</table>
<table><tr><th>Text PNG</th><th>Shuru</th><th>Khatam</th></tr>{T}</table></div>''')
