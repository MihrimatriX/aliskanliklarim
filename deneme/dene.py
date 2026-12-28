import subprocess as sp, re, sys, time, os, json, random, datetime as dt, xml.etree.ElementTree as ET
os.makedirs('cikti',exist_ok=True); P='app.aliskanliklarim'; bad=[]; ALL={}
def adb(*a,b=False,t=60):
    try: r=sp.run(['adb',*a],capture_output=True,timeout=t)
    except sp.TimeoutExpired: print('   zaman doldu',a[:3]); return b'' if b else ''
    return r.stdout if b else (r.stdout+r.stderr).decode(errors='replace')
sh=lambda c,t=60: adb('shell',c,t=t)
n=0
def shot(x):
    global n; n+=1; open(f'cikti/{n:02d}-{x}.png','wb').write(adb('exec-out','screencap','-p',b=True))
def raw():
    sh('rm -f /sdcard/u.xml; uiautomator dump /sdcard/u.xml'); return sh('cat /sdcard/u.xml') # okunamazsa önceki ekran sanılmasın
def nodes():
    for _ in range(8):
        x=raw()
        try: k=ET.fromstring(x[x.index('<?xml'):])
        except Exception: time.sleep(1); continue
        l=[e for e in k.iter('node')]; ids=[e.get('resource-id').split('/')[-1] for e in l]
        if 'aerr_wait' in ids: print('   sistem uyarısı:',[e.get('text') for e in l if e.get('text')]); at(*mid(l[ids.index('aerr_wait')].attrib),3); continue
        if 'aerr_close' in ids: print('   başka uygulama durdu:',[e.get('text') for e in l if e.get('text')]); at(*mid(l[ids.index('aerr_close')].attrib),2); continue
        if 'arka' in ids and 'sekme-analiz' in ids: # açık pencerenin arkasındaki ekranı sayma
            i=ids.index('sekme-analiz'); l=l[i+len(list(l[i].iter('node'))):]
        return [e.attrib for e in l]
    return []
def match(k): return k if callable(k) else (lambda e:e['resource-id'].split('/')[-1]==k)
def find(k): return next((e for e in nodes() if match(k)(e)),None)
def has(rx): return lambda e:bool(re.search(rx,e['text']) or re.search(rx,e['content-desc']))
def box(e): return list(map(int,re.findall(r'-?\d+',e['bounds'])))
def mid(e): a=box(e); return (a[0]+a[2])//2,(a[1]+a[3])//2
def at(x,y,w=1.2): sh(f'input tap {x} {y}'); time.sleep(w)
def tap(k,w=1.2,tries=6):
    for i in range(tries):
        e=find(k)
        if e: at(*mid(e),w); return e
        time.sleep(1.2)
    raise Exception(f'bulunamadı: {k if isinstance(k,str) else "desen"}')
def scroll(d=.33): sh(f'input swipe {W//2} {int(H*.72)} {W//2} {int(H*(.72-d))} 300'); time.sleep(.8)
def seen(k,n=14,low=.86):
    son=None
    for _ in range(n):
        l=nodes(); e=next((x for x in l if match(k)(x)),None); alt=next((box(x)[1]-8*D for x in l if match('sekme-bugun')(x)),H) # yüzen çubuğun arkasında kalan görünmüş sayılmaz
        if e and box(e)[3]-box(e)[1]>8*D and (mid(e)[1]<min(H*low,alt) or box(e)==son): return e
        son=box(e) if e else None; scroll()
    raise Exception(f'kaydırınca da yok: {k if isinstance(k,str) else "desen"}')
def st(k,w=1.2,low=.86): e=seen(k,low=low); at(*mid(e),w); return e
def hold(x,y):
    if API>=30: sh(f'input motionevent DOWN {x} {y}; sleep 1.5; input motionevent UP {x} {y}')
    else: sh(f'input swipe {x} {y} {x} {y} 1500')
    time.sleep(1.5)
def text(k,v,sec=False): st(k,.6); sh('input keyevent 123') if not sec else 0; sh("input text '"+v.replace(' ','%s')+"'"); time.sleep(.6); klavye()
def klavye():
    ac_=lambda:'mInputShown=true' in sh('dumpsys input_method')
    for _ in range(2):
        if not ac_(): return
        geri()
        for _ in range(6):
            if not ac_(): return
            time.sleep(.7)
def yaz(): print('   ekranda:',' | '.join(t for e in nodes() if (t:=e['text'] or e['content-desc']))[:700])
def home():
    sh('input keyevent HOME'); time.sleep(2.5)
    if API<26:
        e=find('cling_dismiss_longpress_info')
        if e: at(*mid(e))
def zamanlar():
    a=sh('dumpsys alarm',t=90); son=(int(sh('date +%s').strip())+90*86400)*1000 # widget kutuphanesinin on yillik alarmi sayilmaz
    ts=[int(x) for x in re.findall(r'Alarm\{\S+ type \d+ (?:origW|w)hen (\d{13}) (?:whenElapsed \d+ )?'+re.escape(P)+r'\}',a)]
    if not ts:
        for x in re.findall(re.escape(P)+r'[^\n]*\n(?:[^\n]*\n){0,3}?[^\n]*origWhen=(\d{4}-\d\d-\d\d \d\d:\d\d:\d\d)',a): ts.append(int(sh(f"date -d '{x}' +%s").strip())*1000)
    ts=sorted({x for x in ts if x<son}); open('cikti/alarm-son.txt' if ts else 'cikti/alarm-yok.txt','w').write(a); return ts
def kac(bek=0):
    t=time.time()
    while True:
        k=len(zamanlar())
        if k or time.time()-t>bek: print('    alarm',k,'kayıtlı',sh(f'cat /data/data/{P}/shared_prefs/expo.modules.notifications*.xml | grep -c "<string"').strip()); return k
        time.sleep(4)
def ac():
    sh(f'am start -W -n {P}/.MainActivity'); time.sleep(3)
    for _ in range(7):
        i={e['resource-id'] for e in nodes()}
        if 'kapat' in i: tap('kapat')
        elif 'arka' in i: klavye(); geri()
        elif 'sekme-bugun' in i and 'ayarlar' not in i: tap('sekme-bugun'); sh(f'input swipe {W//2} {int(H*.3)} {W//2} {int(H*.8)} 100'); time.sleep(1)
        else: return
def geri(): sh('input keyevent BACK'); time.sleep(1.2)
def step(name):
    def d(f): ALL[name]=f; return f
    return d
def run(name):
    print('==',name,flush=True); t=time.time()
    try: ALL[name](); print('   tamam',round(time.time()-t),flush=True)
    except Exception as e:
        bad.append(name); print('   HATA',repr(e),flush=True); shot('hata-'+name.replace(' ','-'))
        try: open(f'cikti/hata-{len(bad)}.txt','w').write('\n'.join(f"{x['resource-id']} | {x['text']} | {x['content-desc']} | {x['bounds']}" for x in nodes()))
        except Exception: pass
def olcu():
    global W,H,D
    s=re.findall(r'(\d+)x(\d+)',sh('wm size'))[-1]; W,H=int(s[0]),int(s[1]); D=int(re.findall(r'\d+',sh('wm density'))[-1])/160; print('ekran',W,H,D)
print(adb('root')); time.sleep(3); adb('wait-for-device')
API=int(sh('getprop ro.build.version.sdk')); olcu(); print('API',API)
sh('settings put global hide_error_dialogs 1; logcat -c; logcat -G 8M'); sh('settings put global window_animation_scale 0; settings put global transition_animation_scale 0; settings put global animator_duration_scale 0; settings put system screen_off_timeout 1800000')
APK=sys.argv[1]
def kur(f): r=adb('install','-r',f,t=300); print('   kurulum',r.strip()[-60:]); assert 'Success' in r,r

@step('eski')
def _():
    kur('deneme/eski.apk'); ac(); time.sleep(3); tap('hazir-0');tap('hazir-1');tap('hazir-3');tap('basla',2)
    ids=[e['resource-id'] for e in nodes() if e['resource-id'].startswith('yap-')]; tap(ids[0]);tap(ids[1])
    tap('ac-'+ids[0][4:]); st('duzenle',2); st('hatirlat',2)
    e=find(lambda e:'permission_allow_button' in e['resource-id'])
    if e: at(*mid(e),2)
    tap('kaydet',3); tap('ayarlar',2); tap('renk-mor'); tap('kapat'); time.sleep(1); shot('eski-surum'); yaz()
    ALL['w-baslatici'](); shot('eski-widget')
    global ONCE; ONCE=[e['content-desc'] for e in nodes() if re.search(r': (Yap|yapıldı|\d+/\d+)$',e['content-desc'])]; print('   ',ONCE); assert len(ONCE)==3
@step('ustune')
def _():
    print('   ',re.findall(r'versionName=\S+|versionCode=\d+',sh(f'dumpsys package {P}'))[:2]); kur(APK); print('   ',re.findall(r'versionName=\S+|versionCode=\d+',sh(f'dumpsys package {P}'))[:2])
    time.sleep(12); a=kac(); print('   uygulama açılmadan alarm',a); assert a,'güncellemeden sonra hatırlatma kurulmadı'
    home(); time.sleep(3); shot('ustune-widget'); d=[e['content-desc'] for e in nodes()]; assert all(x in d for x in ONCE),'eski widget bozuldu'
    ac(); time.sleep(3); shot('ustune-uygulama'); yaz(); assert not find('basla'),'kayıt gitmiş'; assert find(has('1 / 8')) or find(has('1/8')); 
@step('izinler')
def _():
    d=sh(f'dumpsys package {P}'); r=sorted(set(re.findall(r'android\.permission\.\w+|com\.\S+permission\S+',d.split('requested permissions:')[1].split('install permissions:')[0]))); print('   ',r)
    f=re.search(r'(?:pkgFlags|flags)=\[(.*?)\]',d).group(1); print('   ',f); assert not [x for x in r if 'INTERNET' in x or 'NETWORK' in x]; assert 'ALLOW_BACKUP' not in f
    print('    yedek denemesi:',sh(f'bmgr backupnow {P}')[-160:].strip().replace('\n',' / ') if API>=26 else '')
@step('kur')
def _():
    kur(APK); print(sh(f'am start -W -n {P}/.MainActivity')); time.sleep(5); shot('acilis')
    sakin=0
    for _ in range(12):  # sanal telefonun kendi uyarısı dokunuşları yutmasın
        sakin=0 if 'aerr_wait' in raw() else sakin+1; nodes()
        if sakin==3: break
        time.sleep(3)
    for i in range(5):  # sanal telefonun ana ekranı donup öne geçerse ilk açılışı baştan dene
        try:
            yaz(); tap('hazir-0',tries=3);tap('hazir-1');tap('hazir-3')
            text('adin','Deniz'); tap('basla',2); shot('bugun'); yaz(); assert find(has('Deniz')); break
        except Exception as e:
            if i==4: raise
            print('    ilk açılış yinelendi:',repr(e)); shot('yinele'); time.sleep(12); nodes(); sh(f'am force-stop {P}; am start -W -n {P}/.MainActivity'); time.sleep(5)
@step('isaretle')
def _():
    ids=[e['resource-id'] for e in nodes() if e['resource-id'].startswith('yap-')]; assert len(ids)>=3
    tap(ids[0]); tap(ids[1]); shot('isaretli'); sh(f'am force-stop {P}'); ac(); time.sleep(2); yaz(); assert find(has('1/8'))
@step('bilgiler')
def _():
    ac(); tap('ayarlar',2); shot('ayarlar'); tap('bilgilerin',2); shot('bilgiler'); sh('input keyevent 123'); tap('ben-ad',.8); sh('input keyevent 123; input text Can'); time.sleep(.5); shot('bilgi-klavye'); klavye()
    text('ben-soz','Adim adim ilerle'); text('vakit-ad-sabah','Isten once'); st(has('Sabah saati'),2); shot('bilgi-saat'); tap('button1',1.5)
    geri(); geri(); tap('geri-al',1.5); shot('geri-geldi'); assert find(has('Adim adim')); tap('ben-kaydet',2); tap('kapat'); shot('kendi-adiyla'); yaz(); assert find(has('Can')) and find(has('Adim adim ilerle'))
    tap('ayarlar',2); st('bolum'); geri(); time.sleep(1); shot('vakitlere-ayrilmis'); assert find(has('Isten once|ISTEN ONCE'))
@step('aliskanlik')
def _():
    ac(); st('ekle',2); text('ad','Magnezyum'); text('neden','Daha rahat uyku'); st(has('^Sayarak$')); text('hedef','400',True); text('birim','mg'); text('adim','200',True); st('simge',1.5); text('simge-harf','mg'); shot('harfli-simge'); tap('kaydet',2.5); shot('yeni-aliskanlik'); yaz()
    e=seen(has('^Magnezyum')); y=[x for x in nodes() if x['resource-id'].startswith('yap-') and 'Magnezyum' in x['content-desc']]; at(*mid(y[0])); assert '200' in find(lambda e:e['resource-id']==y[0]['resource-id'])['content-desc']; at(*mid(y[0])); shot('iki-dokunus')
    tap('ac-'+y[0]['resource-id'][4:],2); shot('ayrinti'); assert find(has('(?i)^\\S+ \\S+ uyk')); geri()
@step('hatirlatma')
def _():
    ac(); i=[e['resource-id'][3:] for e in nodes() if e['resource-id'].startswith('ac-')][-1]; tap('ac-'+i,2); st('duzenle',2); st('hatirlat',2)
    e=find(lambda e:'permission_allow_button' in e['resource-id'])
    if e: shot('izin'); at(*mid(e),2)
    time.sleep(1); e=find(has(r'aat.*: ?\d\d\.\d\d')); assert e,'saat alanı yok'; k=find('kaydet'); assert mid(e)[1]<mid(k)[1]-20*D,'saat alanı düğmenin altında'
    at(*mid(e),2); shot('saat-secici'); tap('button1'); tap('kaydet',3); shot('kaydedildi')
    k=kac(20); print('   kurulu hatırlatma',k); assert k
    sh(f'am force-stop {P}'); time.sleep(2); print('   zorla durdurunca',kac()); ac(); k=kac(20); print('   yeniden açınca',k); assert k,'zorla durdurmadan sonra hatırlatma kurulmadı'
def ne_zaman(): return zamanlar()[0]//1000
def saat(sec):
    sh('settings put global auto_time 0'); sh(f'date @{sec}'); now=int(sh('date +%s').strip())
    if abs(now-sec)>5: z=sh('date +%z').strip(); x=dt.datetime.fromtimestamp(sec,dt.timezone(dt.timedelta(hours=int(z[:3])))); print('   ',sh(x.strftime('date %m%d%H%M%Y.%S')).strip()); now=int(sh('date +%s').strip())
    assert abs(now-sec)<=5,('saat ayarlanamadı',now,sec); sh('am broadcast -a android.intent.action.TIME_SET >/dev/null')
@step('bildirim')
def _():
    home(); s=ne_zaman(); print('   kurulu',s,sh(f'date -d @{s}').strip()); saat(s-20); d=''
    for _ in range(14):
        time.sleep(10); d=sh(f'dumpsys notification --noredact | grep -A45 "pkg={P}" | grep -E "android.title|android.text"')
        if 'android.title' in d: break
    print('   ',sh('date').strip(),d.strip().replace('\n',' ')); sh('cmd statusbar expand-notifications || service call statusbar 1'); time.sleep(2); shot('bildirim'); assert 'android.title' in d,'bildirim gelmedi'
    e=find(has('işaretlemeyi unutma|rahat uyku')); at(*mid(e),5); shot('bildirimden'); time.sleep(4); assert find('sekme-bugun'),'bildirimden açılınca boş'; print('   önde:',sh('dumpsys activity activities | grep -m1 -E "mResumedActivity|topResumedActivity"').strip()[:120])
@step('ertesi gun')
def _():
    ac(); s=int(sh('date +%s').strip()); saat(s+86400); home()
    for i in (1,2,3): time.sleep(4); shot(f'ertesi-gun-widget-{i}'); yaz()
    ac(); time.sleep(1); shot('ertesi-gun'); yaz(); home(); time.sleep(4); shot('ertesi-gun-widget-4'); yaz(); ac(); assert not find(has('1/8')),'dünün sayısı duruyor'; assert find('sekme-bugun')
@step('yeniden baslat')
def _():
    open('cikti/logcat-once.txt','w').write(adb('logcat','-d',t=120)); adb('reboot'); time.sleep(20); adb('wait-for-device',t=200)
    for _ in range(50):
        if sh('getprop sys.boot_completed',t=10).strip()=='1': break
        time.sleep(4)
    time.sleep(25); adb('root'); time.sleep(3); adb('wait-for-device'); sh('input keyevent 82; wm dismiss-keyguard'); time.sleep(3)
    for _ in range(6):
        a=kac()
        if a: break
        time.sleep(10)
    home(); time.sleep(4); shot('yeniden-acilinca'); print('   uygulama açılmadan alarm',a); assert a,'telefon yeniden açılınca hatırlatma kurulmadı'
def liste():
    dene=[lambda:sh('input keycombination 113 51'),lambda:hold(W//2,int(H*.33)),lambda:hold(W//2,int(H*.5))]
    acik=lambda:[e for e in nodes() if re.search(r'(?<!search_)widgets?_',e['resource-id']) and not re.search('button|quicksearchbox',e['resource-id'])]
    for f in dene:
        home(); f(); time.sleep(3)
        if acik(): return
        w=find(has(r'^(Widgets?|WIDGETS)$'))
        if w: at(*mid(w),3)
        if acik(): return
    shot('liste-yok'); raise Exception('widget listesi açılmadı')
def listeden(ad):
    if API<26:  # eski ana ekranda tek boş sayfa var, yer açılsın
        for l in ('com.google.android.apps.nexuslauncher','com.android.launcher3','com.google.android.googlequicksearchbox'): sh(f'pm clear {l}')
        time.sleep(3)
    liste()
    for _ in range(8):
        if find(has('Alışkanlıklarım')): break
        scroll()
    if not find(has('^'+ad)): tap(has('Alışkanlıklarım'),3)
    if API<31 and not find(has('^'+ad)):
        t=find(has('^Alışkanlıklarım$')); y=mid(t)[1]+int(70*D)
        for _ in range(8):
            e=find(has('^'+ad))
            if e and box(e)[2]<W*.98: break
            sh(f'input swipe {int(W*.8)} {y} {int(W*.35)} {y} 500'); time.sleep(1)
    seen(has('^'+ad),low=.95); shot('liste-'+ad.split()[0]); e=find(has('^'+ad)); x,y=mid(e); at(x,y,1.5); b=find(has(r'^Add'))
    if b: at(*mid(b),4)
    elif API<26:
        X,Y=x,y+int(70*D); T=1500; ev=[f'DispatchPointer(0,0,0,{X},{Y},1,1,0,1,1,0,0)','UserWait(1500)']
        for i in range(1,21): T+=60; ev+=[f'DispatchPointer(0,{T},2,{X+(W//2-X)*i/20:.0f},{Y+(int(H*.4)-Y)*i/20:.0f},1,1,0,1,1,0,0)','UserWait(60)']
        ev+=['UserWait(1200)',f'DispatchPointer(0,{T+1200},1,{W//2},{int(H*.4)},1,1,0,1,1,0,0)']
        open('cikti/surukle.txt','w',newline='\n').write('type= raw events\ncount= 1\nspeed= 1.0\nstart data >>\n'+'\n'.join(ev)+'\n'); adb('push','cikti/surukle.txt','/data/local/tmp/surukle.txt'); print('   ',sh('monkey -f /data/local/tmp/surukle.txt 1 2>&1')[-200:].replace('\n',' / ')); time.sleep(4)
    else: sh(f'input draganddrop {x} {y+int(70*D) if API<31 else y} {W//2} {int(H*.4)} 3000',t=30); time.sleep(4)
@step('w-baslatici')
def _(): listeden('Bugün$'); home(); time.sleep(4); shot('widget-baslaticidan'); assert find(has(': (Yap|yapıldı|\\d+/\\d+)$')),'widget ana ekranda yok'
@step('w-ayarli')
def _():
    listeden('Tek alışkanlık'); time.sleep(3); shot('widget-ayar'); yaz(); tap('widget-sec-1',4); home(); time.sleep(3); shot('widget-tek-baslaticidan')
EK=['Tek','Halka','Hafta','Ay','Izgara']
def sayfalar(ad,k=4):
    home(); home(); g=''
    for i in range(k):
        x=raw(); shot(f'{ad}-{i+1}'); open(f'cikti/{ad}-{i+1}.xml','w').write(x)
        if x==g: break
        g=x; sh(f'input swipe {int(W*.9)} {int(H*.6)} {int(W*.1)} {int(H*.6)} 200'); time.sleep(1.5)
@step('w-galeri')
def _():
    ac(); tap('ayarlar',2); st('widgetlar',2)
    for i in range(6): shot(f'galeri-{i+1}'); scroll(.45)
    geri(); geri(); ac()
    for ad in (['Bugun'] if not globals().get('ONCE') else [])+EK:
        tap('ayarlar',1.5); st('widgetlar',2); st('widget-ekle-'+ad,2)
        if find('widget-sec-0'):
            if ad=='Tek': shot('galeri-secim')
            tap('widget-sec-'+('1' if ad!='Izgara' else '0'),2.5)
        if API<26: b=find(has('uzun bas')); shot('galeri-elle'); assert b; geri(); geri(); return
        if ad=='Tek': shot('sabitle-sor'); yaz()
        b=[e for e in nodes() if re.search(r'(?i)^add( automatically| to home screen)?$',e['text'])]; assert b,'ekleme penceresi yok'; at(*mid(b[-1]),3.5); ac()
        while not find('ayarlar'): geri()
    sayfalar('widget')
@step('w-dokun')
def _():
    home(); home(); say=lambda:{e['content-desc'] for _ in [0] for e in nodes() if e['content-desc']}; bul=None
    for i in range(5):
        l=nodes(); one=[e for e in l if re.search(r': (Yap|yapıldı|\d+/\d+)$',e['content-desc'])]; print('   sayfa',i+1,[e['content-desc'] for e in l if e['content-desc'].count(':') or 'gün' in e['content-desc']][:14])
        y=[e for e in one if e['content-desc'].endswith(': Yap')]
        if y:
            ad=y[0]['content-desc'][:-5]; at(*mid(y[0]),5); d=[e['content-desc'] for e in nodes()]; shot(f'dokunuldu-{i+1}'); assert ad+': yapıldı' in d,('değişmedi',ad); bul=ad; break
        sh(f'input swipe {int(W*.9)} {int(H*.6)} {int(W*.1)} {int(H*.6)} 200'); time.sleep(1.5)
    assert bul; sayfalar('dokunuştan-sonra')
@step('w-baglanti')
def _():
    for soguk in (0,1):
        home(); home()
        if soguk: sh(f'am kill {P}'); time.sleep(1)
        for i in range(5):
            e=find(has(r'tanesinde yapıldı$'))
            if e: break
            sh(f'input swipe {int(W*.9)} {int(H*.6)} {int(W*.1)} {int(H*.6)} 200'); time.sleep(1.5)
        assert e,'hafta satırı yok'; print('   ',e['content-desc']); at(*mid(e),6 if soguk else 3)
        if not (find('duzenle') or find(has('Son 16 hafta'))): print('    ilk dokunuş yalnız ölçü aldı'); at(*mid(e),6 if soguk else 3)
        shot('baglanti-'+('kapali' if soguk else 'acik')); assert find('duzenle') or find(has('Son 16 hafta')),'ayrıntı açılmadı'; geri(); assert find('sekme-bugun')
def indir():
    if API<26: tap(has('(?i)^show roots$'),2); at(*mid(max((e for e in nodes() if e['text']=='Downloads'),key=lambda e:mid(e)[1])),3)
@step('dosya')
def _():
    ac(); tap('ayarlar',2); st('kayitlarin',2); shot('kayitlar'); tap('dosyaya',4); indir(); shot('dosya-kaydet'); yaz(); tap(has(r'(?i)^save$'),4)
    if find(has(r'(?i)^save$')): tap(has(r'(?i)^save$'),4)
    shot('dosya-kaydedildi'); assert find(has('Son yedek: bugün'))
    f=sh('ls -la /sdcard/Download /sdcard/Documents 2>/dev/null'); print('   ',f.strip().replace('\n',' / ')); yol=re.search(r'aliskanliklarim-\S+json',f).group(0); t=sh(f'cat /sdcard/Download/{yol}'); j=json.loads(t); print('    dosya',len(t),'bayt',len(j['plan']['habits']),'alışkanlık',j['plan'].get('me')); adb('pull',f'/sdcard/Download/{yol}','cikti/yedek.json')
    k=len(j['plan']['habits']); st('hepsini-sil',1.5); shot('sil-sor'); tap('sil-onay',3); shot('silindi'); assert find('basla') or find('hazir-0'); st('yedek',2); tap('dosyadan',4); indir(); shot('dosya-sec'); yaz(); tap(has('^'+re.escape(yol[:22])),4); e=find(has('^'+re.escape(yol[:22])))
    if e and API<26:  # Android 7'nin dosya seçicisi 'input tap' olayını parmak saymıyor, gerçek dokunmatik olayı gönder
        x,y=mid(e); print('    dokunmatik',adb('emu','event','mouse',str(x),str(y),'0','1').strip()); time.sleep(.08); adb('emu','event','mouse',str(x),str(y),'0','0'); time.sleep(4); e=find(has('^'+re.escape(yol[:22]))); print('    seçildi' if not e else '    hâlâ seçicide')
        if e: sh('input keyevent 61; input keyevent 20; input keyevent 66'); time.sleep(4)
    elif e: at(*mid(e),4)
    shot('dosya-bulundu'); assert find(has(f'{k} alışkanlık')); tap('yukle',3); shot('geri-yuklendi'); yaz(); assert find('sekme-bugun')
@step('mola tarihi')
def _():
    ac(); st('mola',2); shot('mola'); tap(has('İlk gün: '),2); shot('tarih-secici'); tap('button2'); tap('mola-ver',2); shot('molada'); assert find('mola-bitir'); tap('mola-bitir',2)
@step('not')
def _(): ac(); text_('Sakin bir gun'); 
def text_(v): st('not',2); tap('not-alani',.8); sh("input text '"+v.replace(' ','%s')+"'"); time.sleep(.5); shot('not-klavye'); tap('not-kaydet',2); assert find(has(v)); shot('not')
@step('analiz ve koyu')
def _():
    ac(); tap('sekme-analiz',2.5); shot('analiz')
    if not find('ornek'): scroll()
    if find('ornek'): tap('ornek',3); sh(f'input swipe {W//2} {int(H*.3)} {W//2} {int(H*.9)} 100'); time.sleep(1)
    for i in range(6): shot(f'analiz-{i+1}'); scroll(.55)
    tap('sekme-bugun'); tap('ayarlar',2); st('mod-koyu',2); shot('ayarlar-koyu'); tap('kapat'); shot('koyu'); sayfalar('koyu-widget')
@step('geri tusu')
def _():
    ac(); tap('ayarlar',2); geri(); assert find('sekme-bugun') and not find('mod-koyu'); geri(); assert P not in sh('dumpsys activity activities | grep -m1 -E "mResumedActivity|topResumedActivity"'); ac(); assert find('sekme-bugun')
def sec_dosya(ad):
    sh('mkdir -p /sdcard/Download'); f=f'aliskanliklarim-{ad}.json'
    sh(f'am broadcast -a android.intent.action.MEDIA_SCANNER_SCAN_FILE -d file:///sdcard/Download/{f} >/dev/null'); time.sleep(2)
    ac(); tap('ayarlar',2); st('kayitlarin',2); st('yedek',2); st('dosyadan',4); shot(ad+'-sec')
    if not find(has(f[:-5])): tap(has('(?i)^show roots$')); tap(has('^Downloads$'),3)
    tap(has('^'+f[:-5]),5)
@step('vitrin')
def _():
    sh('mkdir -p /sdcard/Download'); adb('push','deneme/vitrin.json','/sdcard/Download/aliskanliklarim-vitrin.json'); sec_dosya('vitrin'); tap('yukle',3); shot('v-bugun'); ALL['w-galeri'](); ALL['analiz ve koyu']()
@step('cok kayit')
def _():
    random.seed(3); T=dt.date.today(); B=T-dt.timedelta(days=1094); A=['Su içmek','Diş fırçalamak','Yürüyüş','Kitap okumak','Esneme','Akşam çok uzun adı olan bir alışkanlık','Meditasyon','İlaç','Gitar çalmak','Dil çalışmak']
    hs=[{'id':f'k{i}','name':(A[i%10]+(f' {i//10+1}' if i>9 else ''))[:40],'cue':'Kahvaltıdan sonra' if i%3==0 else '','part':['sabah','gun','aksam'][i%3],'start':str(B),'hist':[{'from':str(B),'days':[0,1,2,3,4,5,6] if i%4 else [0,2,4],**({'n':8,'u':'bardak'} if i%7==0 else {}),**({'w':3} if i%7==3 else {})}],**({'rem':480+i*20} if i<12 else {})} for i in range(30)]
    log={}
    for x in range(1095):
        d=str(B+dt.timedelta(days=x)); l={}
        for i in range(30):
            v=2 if random.random()<.45+.015*i else random.choice([0,1,None])
            if v is not None: l[f'k{i}']=v; 
            if v==2: l[f't_k{i}']=random.randint(400,1300)
            if i%7==0: l[f'c_k{i}']=8 if v==2 else random.randint(0,7)
        if x%9==0: l['n_']='Bir not '*12
        log[d]=l
    j=json.dumps({'plan':{'id':'cok','dayEnd':3,'habits':hs,'look':{'renk':'mavi'},'mola':[]},'log':log},ensure_ascii=False); open('cikti/cok.json','w').write(j); print('   yedek',len(j)//1024,'KB'); sh('mkdir -p /sdcard/Download'); adb('push','cikti/cok.json','/sdcard/Download/aliskanliklarim-cok.json'); os.remove('cikti/cok.json')
    sec_dosya('cok')
    assert find(has('30 alışkanlık, 1095')); t=time.time(); tap('yukle',.1)
    while not find('sekme-bugun') or find('yukle'): time.sleep(.3)
    print('   yükleme',round(time.time()-t,1),'sn'); shot('cok-bugun'); sh(f'dumpsys gfxinfo {P} reset >/dev/null')
    for _ in range(4): scroll(.55)
    g=sh(f'dumpsys gfxinfo {P}'); print('   ',re.findall(r'Total frames rendered: \d+|Janky frames: [^\n]+|90th percentile: \S+',g)[:3])
    sh(f'am force-stop {P}'); print('   soğuk açılış',re.findall(r'TotalTime: \d+',sh(f'am start -W -n {P}/.MainActivity'))); t=time.time()
    while not find('sekme-bugun'): time.sleep(.2)
    print('   liste göründü',round(time.time()-t,1)); tap('sekme-analiz',.1); t=time.time()
    while not find('sure-365'): time.sleep(.2)
    print('   analiz',round(time.time()-t,1)); t=time.time(); tap('sure-365',.1); find('sure-365'); print('   1 yıl',round(time.time()-t,1)); time.sleep(2)
    for i in range(9): shot(f'cok-analiz-{i+1}'); scroll(.6)
    tap('sekme-bugun'); i=[e['resource-id'] for e in nodes() if e['resource-id'].startswith('yap-')][1]; tap(i); assert find('sekme-bugun'); print('   alarm',kac(30)); print('   ',re.findall(r'TOTAL(?: PSS)?: *\d+|TOTAL +\d+',sh(f'dumpsys meminfo {P}'))[:1])
@step('buyuk yazi')
def _():
    for olcek in ('1.3','2.0'):
        sh(f'settings put system font_scale {olcek}'); sh(f'am force-stop {P}'); ac(); time.sleep(2); a='yazi-'+olcek; shot(a+'-bugun'); scroll(); shot(a+'-bugun2'); scroll(-.27); scroll(-.27)
        i=next(e['resource-id'] for e in nodes() if e['resource-id'].startswith('ac-')); tap(i,2); shot(a+'-ayrinti'); scroll(.6); shot(a+'-ayrinti2'); geri()
        st('ekle',2); shot(a+'-ekle'); klavye(); scroll(.6); shot(a+'-ekle2'); scroll(.6); shot(a+'-ekle3'); geri(); geri() if find('kapat') else 0; geri() if find('kapat') else 0
        for _ in range(12):
            if find('ayarlar'): break
            scroll(-.27)
        scroll(-.27); tap('ayarlar',2); shot(a+'-ayar'); st('bilgilerin',2); shot(a+'-bilgi'); geri(); geri() if find('kapat') else 0; geri() if find('kapat') else 0
        tap('sekme-analiz',2); shot(a+'-analiz'); scroll(.6); shot(a+'-analiz2'); scroll(.6); shot(a+'-analiz3'); tap('sekme-bugun'); sayfalar(a+'-widget')
    sh('settings put system font_scale 1.0')
@step('kucuk ekran')
def _(): sh('wm size 720x1280; wm density 320'); time.sleep(4); olcu()
@step('tablet')
def _():
    sh('wm size 2560x1600; wm density 320'); time.sleep(5); olcu(); ac(); time.sleep(3); shot('tablet-bugun'); tap('sekme-analiz',2); shot('tablet-analiz'); tap('ayarlar',2); shot('tablet-ayar'); geri(); tap('sekme-bugun')
@step('pil tasarrufu')
def _():
    sh('dumpsys battery unplug; settings put global low_power 1'); print('   ',sh('settings get global low_power').strip()); home(); s=ne_zaman(); saat(s-30); sh('dumpsys deviceidle force-idle >/dev/null'); d=''; t=time.time()
    while time.time()-t<150:
        time.sleep(10); d=sh(f'dumpsys notification --noredact | grep -A45 "pkg={P}" | grep -E "android.title"')
        if d.strip(): break
    print('   ',round(time.time()-t),'sn',d.strip()); shot('pil-bildirim'); sh('dumpsys deviceidle unforce; dumpsys battery reset; settings put global low_power 0'); assert d.strip(),'pil tasarrufunda bildirim gelmedi'

for x in os.environ['SEN'].split(','): run(x.strip())
l=sh('logcat -d',t=90); open('cikti/logcat.txt','w').write(l)
h=[x for x in l.splitlines() if re.search(r'FATAL EXCEPTION|ReactNativeJS.*(Error|Warn)| E ReactNative|ANR in '+P,x)]; print('günlükte hata:',len(h)); print('\n'.join(h[:20]))
print('SONUÇ', 'sorunlu: '+', '.join(bad) if bad else 'hepsi tamam'); sys.exit(bool(bad or h))
