// Brobox Brothers — texts in 14 languages (es, en, pt, fr, de, it, zh, ja, ko, ar, ru, tr, id, hi).
const K = ['level','play','neoTip','rioTip','needRio','needNeo','again','fell','gem','great','day','daily','dailyText','ok','next','again2','map','pause','resume','quit','jump','swap','punch','tagline'];
const S = {
  es: ['Nivel','JUGAR','Neo: ¡doble salto!','Rio: ¡rompe cajas con el puño!','¡Cajas! Cambia a Rio para romperlas','¡Muy alto! Cambia a Neo para el doble salto','¡Otra vez! Tú puedes','¡Uy! De vuelta','¡Gema conseguida!',['¡Genial!','¡Increíble!','¡Bravo!','¡Lo lograste!'],'Día','Premio diario','¡Vuelve mañana para ganar más!','¡Recoger!','SIGUIENTE','REPETIR','MAPA','Pausa','SEGUIR','SALIR AL MAPA','SALTAR','CAMBIAR','PUÑO','Dos hermanos. Ocho mundos. ¡Una gran aventura!'],
  en: ['Level','PLAY','Neo: double jump!','Rio: smash crates!','Crates! Switch to Rio to smash them','Too high! Switch to Neo to double jump','Try again! You can do it','Oops! Back you go','Gem collected!',['Great!','Amazing!','Awesome!','You did it!'],'Day','Daily reward','Come back tomorrow for more!','Collect!','NEXT','REPLAY','MAP','Paused','RESUME','BACK TO MAP','JUMP','SWAP','PUNCH','Two brothers. Eight worlds. One big adventure!'],
  pt: ['Nível','JOGAR','Neo: pulo duplo!','Rio: quebre caixas!','Caixas! Troque para o Rio quebrá-las','Muito alto! Troque para o Neo dar pulo duplo','De novo! Você consegue','Ops! De volta','Gema coletada!',['Ótimo!','Incrível!','Bravo!','Conseguiu!'],'Dia','Prêmio diário','Volte amanhã para ganhar mais!','Pegar!','PRÓXIMO','REPETIR','MAPA','Pausa','CONTINUAR','VOLTAR AO MAPA','PULAR','TROCAR','SOCO','Dois irmãos. Oito mundos. Uma grande aventura!'],
  fr: ['Niveau','JOUER','Neo : double saut !','Rio : casse les caisses !','Des caisses ! Passe à Rio pour les casser','Trop haut ! Passe à Neo pour le double saut','Encore ! Tu peux le faire','Oups ! On recommence','Gemme trouvée !',['Génial !','Incroyable !','Bravo !','Réussi !'],'Jour','Cadeau du jour','Reviens demain pour gagner plus !','Récupérer !','SUIVANT','REJOUER','CARTE','Pause','REPRENDRE','RETOUR À LA CARTE','SAUTER','CHANGER','POING','Deux frères. Huit mondes. Une grande aventure !'],
  de: ['Level','SPIELEN','Neo: Doppelsprung!','Rio: Kisten zertrümmern!','Kisten! Wechsle zu Rio','Zu hoch! Wechsle zu Neo für den Doppelsprung','Nochmal! Du schaffst das','Hoppla! Zurück','Edelstein gefunden!',['Super!','Toll!','Bravo!','Geschafft!'],'Tag','Tagesbelohnung','Komm morgen wieder für mehr!','Abholen!','WEITER','NOCHMAL','KARTE','Pause','WEITER','ZUR KARTE','SPRINGEN','WECHSELN','FAUST','Zwei Brüder. Acht Welten. Ein großes Abenteuer!'],
  it: ['Livello','GIOCA','Neo: doppio salto!','Rio: rompi le casse!','Casse! Passa a Rio per romperle','Troppo alto! Passa a Neo per il doppio salto','Ancora! Ce la puoi fare','Ops! Si riparte','Gemma presa!',['Grande!','Incredibile!','Bravo!','Ce l’hai fatta!'],'Giorno','Premio del giorno','Torna domani per vincere di più!','Prendi!','AVANTI','RIPETI','MAPPA','Pausa','CONTINUA','TORNA ALLA MAPPA','SALTA','CAMBIA','PUGNO','Due fratelli. Otto mondi. Una grande avventura!'],
  zh: ['关卡','开始','Neo：二段跳！','Rio：打碎箱子！','箱子！换成 Rio 来打碎','太高了！换成 Neo 二段跳','再来一次！你能行','哎呀！回来了','获得宝石！',['太棒了！','真厉害！','好极了！','成功了！'],'第','每日奖励','明天再来领取更多！','领取！','下一关','重玩','地图','暂停','继续','返回地图','跳','切换','出拳','两兄弟，八个世界，一场大冒险！'],
  ja: ['レベル','あそぶ','ネオ：2だんジャンプ！','リオ：はこをこわせ！','はこだ！リオにかえてこわそう','たかすぎる！ネオで2だんジャンプ','もういちど！きみならできる','おっと！もどるよ','ジェムゲット！',['すごい！','やったね！','ブラボー！','クリア！'],'日目','きょうのごほうび','あしたもきてね！','うけとる！','つぎへ','もういちど','マップ','ポーズ','つづける','マップへ','ジャンプ','チェンジ','パンチ','ふたりのきょうだい。8つのせかい。だいぼうけん！'],
  ko: ['레벨','플레이','네오: 2단 점프!','리오: 상자를 부숴!','상자다! 리오로 바꿔서 부숴','너무 높아! 네오로 2단 점프','다시! 할 수 있어','앗! 다시 돌아가','보석 획득!',['멋져!','대단해!','브라보!','해냈어!'],'일차','오늘의 보상','내일 또 와서 더 받아요!','받기!','다음','다시','지도','일시정지','계속','지도로','점프','교체','펀치','두 형제, 여덟 세계, 신나는 모험!'],
  ar: ['المستوى','العب','نيو: قفزة مزدوجة!','ريو: حطّم الصناديق!','صناديق! بدّل إلى ريو لتحطيمها','مرتفع جدًا! بدّل إلى نيو للقفزة المزدوجة','مرة أخرى! تستطيع','أوه! عودة','حصلت على جوهرة!',['رائع!','مذهل!','أحسنت!','نجحت!'],'اليوم','جائزة اليوم','عد غدًا لتربح المزيد!','استلم!','التالي','أعد','الخريطة','إيقاف','تابع','إلى الخريطة','اقفز','بدّل','لكمة','أخوان. ثمانية عوالم. مغامرة كبيرة!'],
  ru: ['Уровень','ИГРАТЬ','Нео: двойной прыжок!','Рио: ломай ящики!','Ящики! Переключись на Рио','Слишком высоко! Нео сделает двойной прыжок','Ещё раз! У тебя получится','Ой! Назад','Самоцвет найден!',['Отлично!','Здорово!','Браво!','Получилось!'],'День','Награда дня','Возвращайся завтра за новой наградой!','Забрать!','ДАЛЕЕ','ЗАНОВО','КАРТА','Пауза','ПРОДОЛЖИТЬ','НА КАРТУ','ПРЫЖОК','СМЕНА','УДАР','Два брата. Восемь миров. Большое приключение!'],
  tr: ['Seviye','OYNA','Neo: çift zıplama!','Rio: sandıkları kır!','Sandıklar! Kırmak için Rio’ya geç','Çok yüksek! Çift zıplama için Neo’ya geç','Tekrar! Yapabilirsin','Hop! Geri dönüyoruz','Mücevher alındı!',['Harika!','İnanılmaz!','Bravo!','Başardın!'],'Gün','Günlük ödül','Daha fazlası için yarın gel!','Al!','SONRAKİ','TEKRAR','HARİTA','Duraklat','DEVAM','HARİTAYA DÖN','ZIPLA','DEĞİŞ','YUMRUK','İki kardeş. Sekiz dünya. Büyük bir macera!'],
  id: ['Level','MAIN','Neo: lompat ganda!','Rio: hancurkan peti!','Peti! Ganti ke Rio untuk menghancurkan','Terlalu tinggi! Ganti ke Neo untuk lompat ganda','Coba lagi! Kamu bisa','Ups! Kembali','Permata didapat!',['Hebat!','Luar biasa!','Bravo!','Berhasil!'],'Hari','Hadiah harian','Kembali besok untuk hadiah lagi!','Ambil!','LANJUT','ULANG','PETA','Jeda','LANJUTKAN','KE PETA','LOMPAT','GANTI','PUKUL','Dua saudara. Delapan dunia. Petualangan seru!'],
  hi: ['लेवल','खेलें','नियो: डबल जंप!','रियो: बक्से तोड़ो!','बक्से! तोड़ने के लिए रियो चुनो','बहुत ऊँचा! डबल जंप के लिए नियो चुनो','फिर से! तुम कर सकते हो','ओह! वापस चलो','रत्न मिला!',['शानदार!','कमाल!','वाह!','तुमने कर दिखाया!'],'दिन','रोज़ का इनाम','कल फिर आओ और जीतो!','लो!','अगला','फिर से','नक्शा','रुको','जारी रखें','नक्शे पर','कूदो','बदलो','मुक्का','दो भाई। आठ दुनिया। एक बड़ा रोमांच!'],
};
// world names
export const WORLD_NAMES = {
  es:['Prado Burbuja','Playa Cangrejo','Bosque Fruta','Montaña Helada','Valle Caramelo','Dunas del Sol','Volcán Chispa','Castillo Nube'],
  en:['Bubble Meadow','Crab Beach','Fruit Forest','Frosty Peaks','Candy Valley','Sunny Dunes','Spark Volcano','Cloud Castle'],
  pt:['Prado Bolha','Praia do Caranguejo','Floresta Frutada','Picos Gelados','Vale Doce','Dunas do Sol','Vulcão Faísca','Castelo Nuvem'],
  fr:['Prairie Bulle','Plage du Crabe','Forêt Fruitée','Pics Glacés','Vallée Bonbon','Dunes du Soleil','Volcan Étincelle','Château Nuage'],
  de:['Blasenwiese','Krabbenstrand','Fruchtwald','Frostgipfel','Bonbontal','Sonnendünen','Funkenvulkan','Wolkenschloss'],
  it:['Prato Bolla','Spiaggia del Granchio','Bosco Fruttato','Vette Gelate','Valle Caramella','Dune del Sole','Vulcano Scintilla','Castello Nuvola'],
  zh:['泡泡草地','螃蟹海滩','水果森林','冰雪山峰','糖果山谷','阳光沙丘','火花火山','云朵城堡'],
  ja:['あわあわ草原','カニのビーチ','フルーツの森','こおりの山','キャンディの谷','おひさま砂丘','ひばな火山','くものお城'],
  ko:['방울 초원','꽃게 해변','과일 숲','얼음 봉우리','사탕 계곡','햇살 사구','불꽃 화산','구름 성'],
  ar:['مرج الفقاعات','شاطئ السلطعون','غابة الفاكهة','القمم المتجمدة','وادي الحلوى','كثبان الشمس','بركان الشرارة','قلعة الغيوم'],
  ru:['Пузырчатый луг','Крабовый пляж','Фруктовый лес','Ледяные вершины','Конфетная долина','Солнечные дюны','Вулкан Искра','Облачный замок'],
  tr:['Baloncuk Çayırı','Yengeç Plajı','Meyve Ormanı','Buzlu Zirveler','Şeker Vadisi','Güneş Kumulları','Kıvılcım Yanardağı','Bulut Şatosu'],
  id:['Padang Gelembung','Pantai Kepiting','Hutan Buah','Puncak Beku','Lembah Permen','Bukit Pasir Cerah','Gunung Percik','Istana Awan'],
  hi:['बुलबुला मैदान','केकड़ा तट','फलों का जंगल','बर्फीली चोटियाँ','टॉफ़ी घाटी','धूप के टीले','चिंगारी ज्वालामुखी','बादल महल'],
};
const pick = () => { const l = (navigator.language||'en').slice(0,2).toLowerCase(); return S[l] ? l : 'en'; };
const L = pick();
document.documentElement.lang = L; if(L==='ar') document.documentElement.dir = 'ltr';
export function t(k){ const i = K.indexOf(k); if(i<0) return k; return (S[L]||S.en)[i] ?? S.en[i]; }
export const langName = L;
export function worldName(i){ return (WORLD_NAMES[L]||WORLD_NAMES.en)[i]; }
export function applyTexts(){ for(const el of document.querySelectorAll('[data-t]')) el.textContent = t(el.dataset.t); }
applyTexts();
