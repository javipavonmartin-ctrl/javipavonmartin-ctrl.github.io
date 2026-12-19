// Bingo — texts in 14 languages.
const K = ['play','level','puff','tagline','eatTip','puffTip','grow','pearl','ouch','great','day','daily','dailyText','ok','next','again2','map','pause','resume','quit','bigger'];
const S = {
  es:['JUGAR','Nivel','HINCHAR','¡Come, crece y explora el océano!','Arrastra el dedo: Bingo te sigue','¡Pulsa HINCHAR para asustar a los peces malos!','¡Bingo ha crecido!','¡Perla conseguida!','¡Ay!',['¡Genial!','¡Increíble!','¡Bravo!','¡Lo lograste!'],'Día','Premio diario','¡Vuelve mañana para ganar más!','¡Recoger!','SIGUIENTE','REPETIR','MAPA','Pausa','SEGUIR','SALIR AL MAPA','¡Es más grande que tú!'],
  en:['PLAY','Level','PUFF','Eat, grow and explore the ocean!','Drag your finger: Bingo follows you','Tap PUFF to scare the bad fish away!','Bingo grew bigger!','Pearl collected!','Ouch!',['Great!','Amazing!','Awesome!','You did it!'],'Day','Daily reward','Come back tomorrow for more!','Collect!','NEXT','REPLAY','MAP','Paused','RESUME','BACK TO MAP','It’s bigger than you!'],
  pt:['JOGAR','Nível','INFLAR','Coma, cresça e explore o oceano!','Arraste o dedo: o Bingo segue você','Toque em INFLAR para assustar os peixes maus!','O Bingo cresceu!','Pérola coletada!','Ai!',['Ótimo!','Incrível!','Bravo!','Conseguiu!'],'Dia','Prêmio diário','Volte amanhã para ganhar mais!','Pegar!','PRÓXIMO','REPETIR','MAPA','Pausa','CONTINUAR','VOLTAR AO MAPA','É maior que você!'],
  fr:['JOUER','Niveau','GONFLER','Mange, grandis et explore l’océan !','Glisse ton doigt : Bingo te suit','Touche GONFLER pour effrayer les méchants poissons !','Bingo a grandi !','Perle trouvée !','Aïe !',['Génial !','Incroyable !','Bravo !','Réussi !'],'Jour','Cadeau du jour','Reviens demain pour gagner plus !','Récupérer !','SUIVANT','REJOUER','CARTE','Pause','REPRENDRE','RETOUR À LA CARTE','Il est plus gros que toi !'],
  de:['SPIELEN','Level','AUFBLASEN','Fressen, wachsen und den Ozean erkunden!','Zieh den Finger: Bingo folgt dir','Tippe AUFBLASEN, um böse Fische zu verscheuchen!','Bingo ist gewachsen!','Perle gefunden!','Autsch!',['Super!','Toll!','Bravo!','Geschafft!'],'Tag','Tagesbelohnung','Komm morgen wieder für mehr!','Abholen!','WEITER','NOCHMAL','KARTE','Pause','WEITER','ZUR KARTE','Der ist größer als du!'],
  it:['GIOCA','Livello','GONFIA','Mangia, cresci ed esplora l’oceano!','Trascina il dito: Bingo ti segue','Tocca GONFIA per spaventare i pesci cattivi!','Bingo è cresciuto!','Perla presa!','Ahi!',['Grande!','Incredibile!','Bravo!','Ce l’hai fatta!'],'Giorno','Premio del giorno','Torna domani per vincere di più!','Prendi!','AVANTI','RIPETI','MAPPA','Pausa','CONTINUA','TORNA ALLA MAPPA','È più grande di te!'],
  zh:['开始','关卡','鼓起来','吃东西、长大、探索海洋！','拖动手指：Bingo 会跟着你','点“鼓起来”吓跑坏鱼！','Bingo 长大了！','获得珍珠！','哎哟！',['太棒了！','真厉害！','好极了！','成功了！'],'第','每日奖励','明天再来领取更多！','领取！','下一关','重玩','地图','暂停','继续','返回地图','它比你大！'],
  ja:['あそぶ','レベル','ふくらむ','たべて、おおきくなって、うみをたんけん！','ゆびをうごかすとビンゴがついてくるよ','「ふくらむ」でわるいさかなをおいはらおう！','ビンゴがおおきくなった！','しんじゅゲット！','いたっ！',['すごい！','やったね！','ブラボー！','クリア！'],'日目','きょうのごほうび','あしたもきてね！','うけとる！','つぎへ','もういちど','マップ','ポーズ','つづける','マップへ','きみよりおおきいよ！'],
  ko:['플레이','레벨','부풀기','먹고, 자라고, 바다를 탐험해요!','손가락을 움직이면 빙고가 따라와요','부풀기를 눌러 나쁜 물고기를 쫓아내요!','빙고가 자랐어요!','진주 획득!','아야!',['멋져!','대단해!','브라보!','해냈어!'],'일차','오늘의 보상','내일 또 와서 더 받아요!','받기!','다음','다시','지도','일시정지','계속','지도로','너보다 커!'],
  ar:['العب','المستوى','انتفخ','كُل وكبر واستكشف المحيط!','اسحب إصبعك: بينغو يتبعك','اضغط انتفخ لتخيف الأسماك الشريرة!','بينغو كبر!','حصلت على لؤلؤة!','آي!',['رائع!','مذهل!','أحسنت!','نجحت!'],'اليوم','جائزة اليوم','عد غدًا لتربح المزيد!','استلم!','التالي','أعد','الخريطة','إيقاف','تابع','إلى الخريطة','إنه أكبر منك!'],
  ru:['ИГРАТЬ','Уровень','НАДУТЬСЯ','Ешь, расти и исследуй океан!','Веди пальцем — Бинго плывёт за тобой','Жми НАДУТЬСЯ, чтобы отпугнуть злых рыб!','Бинго вырос!','Жемчужина найдена!','Ой!',['Отлично!','Здорово!','Браво!','Получилось!'],'День','Награда дня','Возвращайся завтра за новой наградой!','Забрать!','ДАЛЕЕ','ЗАНОВО','КАРТА','Пауза','ПРОДОЛЖИТЬ','НА КАРТУ','Он больше тебя!'],
  tr:['OYNA','Seviye','ŞİŞ','Ye, büyü ve okyanusu keşfet!','Parmağını sürükle: Bingo seni takip eder','Kötü balıkları korkutmak için ŞİŞ’e dokun!','Bingo büyüdü!','İnci alındı!','Ay!',['Harika!','İnanılmaz!','Bravo!','Başardın!'],'Gün','Günlük ödül','Daha fazlası için yarın gel!','Al!','SONRAKİ','TEKRAR','HARİTA','Duraklat','DEVAM','HARİTAYA DÖN','Senden büyük!'],
  id:['MAIN','Level','MENGEMBANG','Makan, tumbuh, dan jelajahi lautan!','Geser jarimu: Bingo mengikutimu','Ketuk MENGEMBANG untuk menakuti ikan jahat!','Bingo tumbuh besar!','Mutiara didapat!','Aduh!',['Hebat!','Luar biasa!','Bravo!','Berhasil!'],'Hari','Hadiah harian','Kembali besok untuk hadiah lagi!','Ambil!','LANJUT','ULANG','PETA','Jeda','LANJUTKAN','KE PETA','Dia lebih besar darimu!'],
  hi:['खेलें','लेवल','फूलो','खाओ, बड़े हो और समुद्र घूमो!','उंगली खींचो: बिंगो तुम्हारे पीछे आएगा','बुरी मछलियों को डराने के लिए फूलो दबाओ!','बिंगो बड़ा हो गया!','मोती मिला!','आह!',['शानदार!','कमाल!','वाह!','तुमने कर दिखाया!'],'दिन','रोज़ का इनाम','कल फिर आओ और जीतो!','लो!','अगला','फिर से','नक्शा','रुको','जारी रखें','नक्शे पर','यह तुमसे बड़ा है!'],
};
export const WORLD_NAMES = {
  es:['Arrecife Coral','Bosque de Algas','Barco Hundido','Mar Helado','Fumarolas','Laguna Rosa','Abismo Oscuro','Ruinas Perdidas'],
  en:['Coral Reef','Kelp Forest','Sunken Ship','Frozen Sea','Hot Vents','Pink Lagoon','Dark Abyss','Lost Ruins'],
  pt:['Recife de Coral','Floresta de Algas','Navio Afundado','Mar Gelado','Fontes Termais','Lagoa Rosa','Abismo Escuro','Ruínas Perdidas'],
  fr:['Récif de corail','Forêt de varech','Épave','Mer gelée','Sources chaudes','Lagon rose','Abîme sombre','Ruines perdues'],
  de:['Korallenriff','Tangwald','Wrack','Eismeer','Heiße Quellen','Rosa Lagune','Dunkle Tiefe','Verlorene Ruinen'],
  it:['Barriera corallina','Foresta di alghe','Nave affondata','Mare ghiacciato','Sorgenti calde','Laguna rosa','Abisso oscuro','Rovine perdute'],
  zh:['珊瑚礁','海藻森林','沉船','冰冻之海','热泉','粉色泻湖','黑暗深渊','失落遗迹'],
  ja:['サンゴしょう','かいそうの森','しずんだ船','こおりの海','あつい泉','ピンクのラグーン','くらやみの深海','わすれられた遺跡'],
  ko:['산호초','다시마 숲','침몰선','얼음 바다','뜨거운 분출구','분홍 석호','어두운 심연','잃어버린 유적'],
  ar:['الشعاب المرجانية','غابة الطحالب','السفينة الغارقة','البحر المتجمد','الينابيع الحارة','البحيرة الوردية','الهاوية المظلمة','الأطلال المفقودة'],
  ru:['Коралловый риф','Лес водорослей','Затонувший корабль','Ледяное море','Горячие источники','Розовая лагуна','Тёмная бездна','Затерянные руины'],
  tr:['Mercan Resifi','Yosun Ormanı','Batık Gemi','Donmuş Deniz','Sıcak Kaynaklar','Pembe Lagün','Karanlık Derinlik','Kayıp Harabeler'],
  id:['Terumbu Karang','Hutan Rumput Laut','Kapal Karam','Laut Beku','Sumber Panas','Laguna Merah Muda','Jurang Gelap','Reruntuhan Hilang'],
  hi:['मूंगा चट्टान','समुद्री घास वन','डूबा जहाज़','जमा हुआ सागर','गरम झरने','गुलाबी लैगून','अंधेरी गहराई','खोए खंडहर'],
};
const pick = () => { const l = (navigator.language||'en').slice(0,2).toLowerCase(); return S[l] ? l : 'en'; };
const L = pick(); document.documentElement.lang = L;
export function t(k){ const i = K.indexOf(k); if(i<0) return k; return (S[L]||S.en)[i] ?? S.en[i]; }
export function worldName(i){ return (WORLD_NAMES[L]||WORLD_NAMES.en)[i]; }
for(const el of document.querySelectorAll('[data-t]')) el.textContent = t(el.dataset.t);
