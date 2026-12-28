"""Add a CapCut desktop (Windows) project to the kit made by vnkit.py. Needs pycapcut==0.0.4. Media paths hold a token that install.ps1 replaces."""
import json,os,shutil,time,uuid,pycapcut as cc
K=os.path.abspath('work/vnkit/Aadi_Bazaar_VN_Kit'); J=json.load(open('work/vnkit/kit.json')); D=f'{K}/CapCut_Project'; shutil.rmtree(D,ignore_errors=True); os.makedirs(D)
us=lambda s:round(s*1e6); s=cc.ScriptFile(1080,1920,30); T=cc.TrackType; meta=[]; now=int(time.time())
def rng(a,b): return cc.Timerange(us(a),us(b)-us(a))
def reg(m,kind,w=0,h=0):
    p=os.path.relpath(m.path,K).replace(os.sep,'/'); m.path='@@DRAFT@@/'+p; lid=str(uuid.uuid4()); m.local_material_id=lid
    meta.append(dict(create_time=now,duration=m.duration,extra_info=os.path.basename(p),file_Path=m.path,height=h,id=lid,import_time=now,import_time_ms=now*1000000,item_source=1,md5='',metetype=kind,roughcut_time_range=dict(duration=m.duration if kind!='photo' else -1,start=0 if kind!='photo' else -1),sub_time_range=dict(duration=-1,start=-1),type=0,width=w))
for n,i in (('clips',0),('banner',1),('text',2),('matka',3)): s.add_track(T.video,n,relative_index=i)
for n in ('voice','song'): s.add_track(T.audio,n)
for c in J['clips']:
    m=cc.VideoMaterial(f"{K}/1_Clips/{c['file']}"); r=rng(c['t0'],c['t0']+c['d']); m.duration=r.duration; reg(m,'video',1080,1920); s.add_segment(cc.VideoSegment(m,r,source_timerange=cc.Timerange(0,r.duration),volume=0),'clips')
for x in J['text']:
    m=cc.VideoMaterial(f"{K}/2_Text_PNG/{x['file']}"); reg(m,'photo',1080,1920); s.add_segment(cc.VideoSegment(m,rng(x['a'],x['b'])),'banner' if x['file'][:2]=='00' else 'matka' if 'Matka' in x['file'] else 'text')
for t,f in (('voice','2_Sirf_Voice.m4a'),('song','3_Sirf_Song_Effects.m4a')):
    m=cc.AudioMaterial(f'{K}/3_Audio/{f}'); reg(m,'music'); s.add_segment(cc.AudioSegment(m,rng(0,J['total'])),t)
s.dump(f'{D}/draft_content.json')
j=json.load(open(f'{D}/draft_content.json')); lid={os.path.basename(m['file_Path']):m['id'] for m in meta}
for a in j['materials']['audios']: a['local_material_id']=lid[os.path.basename(a['path'])]
j['id']=str(uuid.uuid4()).upper(); json.dump(j,open(f'{D}/draft_content.json','w'))
from pycapcut import assets
q=json.load(open(assets.get_asset_path('DRAFT_META_TEMPLATE'))); q.update(draft_id=j['id'],draft_name='@@NAME@@',draft_fold_path='@@DRAFT@@',draft_root_path='@@ROOT@@',tm_duration=us(J['total']),tm_draft_create=now*1000000,tm_draft_modified=now*1000000)
q['draft_materials'][0]['value']=meta; json.dump(q,open(f'{D}/draft_meta_info.json','w'))
open(f'{D}/install.ps1','w',newline='\r\n').write(r'''# Copies this kit into CapCut's project folder as a NEW project. Nothing already there is changed or deleted.
$ErrorActionPreference = 'Stop'
$here = Split-Path -Parent $MyInvocation.MyCommand.Path
$kit = Split-Path -Parent $here
$root = Join-Path $env:LOCALAPPDATA 'CapCut/User Data/Projects/com.lveditor.draft'
if (-not (Test-Path -LiteralPath $root)) {
  Write-Host 'CapCut project folder not found. In CapCut open Settings > Project and copy the "Save to" location.'
  $root = (Read-Host 'Paste that folder here').Trim('"')
  if (-not $root -or -not (Test-Path -LiteralPath $root)) { throw 'Folder not found. Nothing was installed.' }
}
$name = 'Aadi_Bazaar_Reel'; $i = 2
while (Test-Path -LiteralPath (Join-Path $root $name)) { $name = "Aadi_Bazaar_Reel_$i"; $i++ }
$dest = Join-Path $root $name
New-Item -ItemType Directory -Path $dest | Out-Null
foreach ($d in '1_Clips', '2_Text_PNG', '3_Audio') { Copy-Item -LiteralPath (Join-Path $kit $d) -Destination $dest -Recurse }
$enc = New-Object System.Text.UTF8Encoding($false)
foreach ($f in 'draft_content.json', 'draft_meta_info.json') {
  $t = [IO.File]::ReadAllText((Join-Path $here $f), $enc)
  $t = $t.Replace('@@DRAFT@@', $dest.Replace('\', '/')).Replace('@@ROOT@@', $root.Replace('\', '/')).Replace('@@NAME@@', $name)
  [IO.File]::WriteAllText((Join-Path $dest $f), $t, $enc)
}
Write-Host "Done. Open CapCut and look for the project: $name"
''')
open(f'{K}/INSTALL_CapCut_Windows.bat','w',newline='\r\n').write('@echo off\npowershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0CapCut_Project\\install.ps1"\npause\n')
print('segments',{t['name']:len(t['segments']) for t in j['tracks']},'duration',j['duration'],'materials',len(meta))
