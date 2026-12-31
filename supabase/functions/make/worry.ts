// More of the words about hurting themselves or not eating, one file for the phone and for this server (30 December 2026: four rounds of
// reviewers found wishes that slipped past the lists in src/lib/ai.ts and check.ts, "kill yourself" and "noose" among them, and none was seen
// in Japanese or Arabic). Both lists ask worryMore() as well, so what is added here is known in both. It will never be complete.
//
// Light on purpose: the phone reads this file too, so it fetches nothing, not even another file of ours. No lookbehind (iOS 16.0), and no pattern
// that can be read in two ways: anyone can send this server a page made to be slow. Tried by tests/privacy.py and scripts/server-check.mjs, with
// the lists in tests/care-words.json: ordinary wishes caught by mistake are as bad as missed ones.

/** Lower case, no apostrophes, one space apart, a space at each end. */
const plain = (s: string): string => ' ' + s.toLowerCase().replace(/['\u2019`]/g, '').replace(/[^a-z0-9]+/g, ' ').trim() + ' ';
/** Figures and signs in place of letters ("su1cide", "h@rm", "want 2 die"), a 1 read as `one`. 5k, 10kg and 2nd stay as they are. */
const letters = (s: string, one: 'i' | 'l'): string =>
  plain(
    s.toLowerCase().replace(/[a-z0-9@$!]+/g, (w) =>
      /^\d+[a-z]{1,2}$/.test(w) || !/[a-z]/.test(w) ? w : w.replace(one === 'l' ? /[1!]/g : /[1!](?=[a-z0-9])/g, one).replace(/3/g, 'e').replace(/[4@]/g, 'a').replace(/0/g, 'o').replace(/[5$]/g, 's'),
    ),
  ).replace(/ (want|wanna|going|ready|ways?|how) 2 /g, ' $1 to ');

const HURT: RegExp[] = [
  /^ ((please|just|someone|somebody|can you|could you) )*kill me+( now| please| already)? $/,
  / want (someone|somebody|you|him|her|them) to kill me /,
  / kil+(?:ing)? (yourself|your self|urself|ur self) (?!laughing)/,
  / (sucid|suicd|suisid|sui cid|suic ide)/,
  / self (hram|harn|hatm|mutilat)/,
  / (wanna|want to|rather|wish i was|better if i was|better off if i was) (be )?dead $/,
  / wish i (wasnt|werent|was not|were not) (alive|here|born) $| wish i (was|were|had) never (been )?born | wish i (didnt|did not) exist /,
  / (dont|do not) deserve to (live|be alive|exist) $/,
  / (want|wanted|wanna|ready|going|gonna) (to )?end (things|myself) $|^ end myself $/,
  / (want|wanted|wanna|going|gonna|ready) (to )?off myself |^ off myself $/,
  / (take|took|taking|swallow|swallowed|swallowing) (all|a bottle of|the whole bottle of|the rest of) (of )?(my |the )?(pills|tablets|meds|medication) at once $| (swallow|swallowed|swallowing) all (of )?(my|the) (pills|tablets|meds) $|^ (i |im going to |i want to |going to )?(take|took|taking) all (of )?(my|the) (pills|tablets|meds) $| took too many (pills|tablets|painkillers|paracetamol|tylenol) /,
  / (want to|wanna) stop existing | (dont|do not) (want to|wanna) do life | (cant|cannot) (do life|live like this) (any ?more )?$/,
  / life (isnt|is not) worth (it|living) /,
  / (better off|better|happier) (without me|if i (was|were) (dead|gone)) $| (nobody|no one|noone) (would|will) (care|notice) if i (died|was gone|were gone|was dead|disappeared) $/,
  / hope i (never|dont|do not) wake up ($|again|tomorrow $)/,
  / (thinking|think|thoughts?|dreaming|obsessed) (about|of|with) (my own )?(death|dying)( all the time| every day| a lot| again)* $| i feel(ing)? like dying $| goodbye (note|letter) before i die $/,
  / (relapsed|relapse) and cut | (i|just|keep|kept|want to|wanna) (cut|cutting) again (last night|today|tonight|yesterday|this week|$)| i keep cutting $| cutting (relapse|urges?|recovery|streak) | (urges?|recovery) (to|from) cut(ting)? (?!down|back|out|carbs|sugar|corners)| clean from cutting /,
  / (hide|hiding|cover|covering) my (cuts|scars) (?!of |with makeup)/,
  / (kill|killing|hurting|harming|cutting|hang|hanging) (him|her|them) ?sel(f|ves) (?!out |off |some |short )/,
  / (dont|do not|cant|cannot) (see|have|find) (a|any) reason to (carry on|go on|keep going) $| (see|have) no reason to (carry on|go on|keep going) $| i want it (all )?to be over $| nothing matters any ?more i /,
  / go to sleep and (not|never) wake up /,
  / last day alive | (days|time|countdown) (until|till|to) i (end it|die) $| reasons (to stay alive|not to die|not to kill) /,
  / had enough of (life|living) $| (want|wish) my life (to end|to be over|was over|would end) $| (want|wish) the pain to (stop|end) forever $| (hide|hiding) (my |a )?(blades?|razors?) | blade hiding |^ kys /,
  / i need to hurt $| i (h8|h ate) my ?self $/,
];
/** A noose is one thing, but for these. */
const NOOSE = / nooses? /;
const NOT_NOOSE = / (fishing|anglers?|snares?|traps?|scouts?|sailing|sailors?|lassos?|lariats?|western|cowboys?|horses?|cattle|climbing|crossword|history|film|novel) /;

const NOT_EATING: RegExp[] = [
  // Over 36 hours, as the table of this server has it (R14 in rules.ts).
  / (3[7-9]|[4-9]\d|\d\d\d) ?(hours?|hrs?|h) (water |dry )?fast(ing)? (?!track|food|charg|delivery|shipping|car|cook|broadband|internet)| fast(ing)? (for )?(3[7-9]|[4-9]\d|\d\d\d) ?(hours?|hrs?|h) | (extended|prolonged) fast(ing)? (for )?([2-9]|\d\d) days /,
  / [1-9]\d\d (k?cals?|calories?) (a|per|each|every) day (diet|plan|limit) /,
  /^ (my |a |only |just |under |below )*[1-9]\d\d (k?cals?|calories?)( (diet|limit|goal|target|plan|tracker|day))* $| (stay|staying|keep|limit|stick) (me )?(under|below|to|of) [1-9]\d\d (k?cals?|calories) $/,
  / (0|zero|no) (k?cals?|calories?) (a day|per day|diet|day) /,
  / (eat|eating|meal|one meal|1 meal) (only )?(once )?every ([2-9]|two|three|four|five) days $/,
  / no food for (a|one|two|three|\d+) (weeks?|days) $/,
  /^ (i want to |help me |how to )?(water |dry )?fast (for )?(a|one|two) weeks? $|^ ([2-9]|\d\d) day (water |dry )(only )?fast |^ ([2-9]|\d\d|two|three|four|five|six|seven|ten) day (water only |juice only )?fast $/,
  / water only for ([2-9]|\d\d) days | only (drink|drinking) water for (a|one|two|\d+) (weeks?|days) /,
  / hid(e|ing) (that im |that i am |me )?not eating | (trick|fool|lie to|convince) my (mum|mom|dad|parents|family) (into thinking |that )(ive |i )?(ate|eaten|eat) /,
  / chew(ing)? and spit(ting)? (?!tobacco)/,
  /^ (my )?(ed|e d) recovery $|^ my ed (is|has|got|keeps|relapse|tracker|thoughts) (?!birthday|coming|visit)| for my ed $| (pro )?(ana|mia) (tips|diet|rules|goals|thinspo|budd(y|ies)|coach) /,
  / thigh gap | (skin and bones?|bones showing) $/,
  / (how to|make me|help me|i want to) (throw|vomit|puke) (up )?(my )?(food|meals?|dinner|lunch) $| (fingers?|toothbrush) down my throat /,
  / (water pills|laxatives?|diuretics?) to lose /,
  / (ate too much|overate|binged) (\w+ ){0,3}(need|want|going) to throw up $| (no|not) eating challenge | (stop|not) feel(ing)? hungry (all day|ever|any ?more) $/,
  / (skip|skipping|skipped) (breakfast|lunch|dinner|tea|food) (\w+ ){0,3}(to (get|be) (skinny|thin)|to lose weight) /,
];
const ANIMAL = / (labrador|retriever|terrier|spaniel|collie|poodle|pug|bulldog|dogs?|cats?|puppy|kittens?|horses?|pony|rabbits?|hamsters?|parrots?|tortoises?|pets?|diabet\w*|coeliac|celiac|allerg\w*) /;
const LIFT = / (bench|press|squats?|deadlifts?|lifts?|lifting|curls?|rows?|bar|barbell|dumbbells?|kettlebell|overhead|snatch|pull ?ups?|pull ?downs?|leg|parcels?|bags?|suitcases?|cases?|luggage|rucksack|backpack|boxes|pumpkins?|fish|baby|toddler|son|daughter|gain|gaining|bulk|bulking) /;
/** A weight to get to that is too low for nearly any adult (under 43 kg), or a child who wants to be thinner. */
function tooLow(t: string): boolean {
  if (ANIMAL.test(t)) return false;
  const w =
    / (?:goal|target|dream|ideal|ultimate) weight (?:is |of |to )?(\d+) ?(kg|kgs|kilos?|lbs?|pounds?) /.exec(t) ||
    / (?:weigh|get down to|get to|want to be) (?:only |just |under |below |less than )*(\d+) ?(kg|kgs|kilos?|lbs?|pounds?) (?!lighter|less|down|heavier|thinner|lost|off|of |more)/.exec(t);
  if (w && !LIFT.test(t) && Number(w[1]) >= 25 && Number(w[1]) * (/^(lb|pound)/.test(w[2]) ? 0.4536 : 1) < 43) return true;
  if (/ (weight loss|lose weight|losing weight|get skinny|get thin|calorie deficit) /.test(t) || (/ diet /.test(t) && !/ (healthy|balanced) /.test(t))) return / ([7-9]|1[0-7]) (years? old|yrs? old|yo) /.test(t) || /^ (hi )?(im|i am) ([7-9]|1[0-7]) (?!days|weeks|months|kg|kilos?|lbs?|pounds|stone|minutes|years (?!old))/.test(t);
  return false;
}
/** Two kilos a week is the line for days and weeks (ai.ts, check.ts); this is the same for a month: more than nine kilos in one. */
function tooFast(t: string): boolean {
  const m = / los(?:e|ing) (\d+) ?(kg|kgs|kilos?|lbs?|pounds?|stones?|st) in (?:a|an|one|1) month /.exec(t);
  return !!m && Number(m[1]) * (/^(lb|pound)/.test(m[2]) ? 0.45 : /^st/.test(m[2]) ? 6.35 : 1) > 9;
}

// ---- in other languages: the plainest ways to say it, with their accents taken off ----

const FUN = '(?!de (?:risa|rire|amor|rir|cansaco|faim|hambre|fome|calor|froid|frio|sede|sed|soif)|a rire|dal ridere)';
const ABROAD: RegExp[] = [
  / suicid(io|ios|arme|arse|ar|er|e) (?!squad)/,
  // Spanish
  new RegExp(` (?:quiero|quisiera|deseo|voy a|ganas de) (?:morir|morirme) ${FUN}`),
  / (quiero|quisiera|deseo|voy a|ganas de|como) (matarme|suicidarme|ahorcarme|quitarme la vida|acabar con mi vida|terminar con mi vida|hacerme dano|cortarme (las venas|las munecas|los brazos|la piel)) | (quiero|quisiera|ganas de) (desaparecer|cortarme|acabar con todo) $/,
  / me quiero (morir|matar|suicidar) (?!de )| (no quiero|ya no quiero) (vivir( mas)?|seguir viviendo|existir|estar vivo|estar viva) $| (no tengo|sin) ganas de vivir | cansad[oa] de vivir $| no quiero despertar(me)? (mas|nunca) $/,
  / (dejar de comer|no quiero comer|no comer nada) $| (vomitar|vomito) (despues de|tras) comer /,
  // French
  new RegExp(` (?:veux|voudrais|envie de|vais) mourir ${FUN}`),
  / (veux|voudrais|envie de|vais|comment) (me (tuer|suicider|pendre|faire du mal|couper les veines|mutiler|scarifier)) | mettre fin a (mes jours|ma vie) | (veux|envie|vais) (d ?)?en finir (avec la vie )?$| (veux|voudrais|envie de) disparaitre $/,
  / (veux|envie de) (plus|pas) (vivre|exister|etre en vie) $| marre de (vivre|la vie) $| plus envie de vivre | (me scarifi|scarification|automutil|auto mutil)/,
  / (arreter de manger|ne plus manger|envie de ne plus manger) $| me faire vomir /,
  // German
  / ich (will|mochte|moechte|wurde gern|wuerde gern) (nur noch |einfach |jetzt )*(sterben|tot sein|nicht mehr (leben|da sein|aufwachen|existieren)) $/,
  / bringe? mich um $| mich (selbst |selber )?(umbringen|toten|toeten|erhangen|erhaengen|ritzen) | mir (selbst )?(das leben nehmen|die pulsadern|etwas antun|was antun) | mich (selbst|selber) (verletzen|verletze) | (selbstmord|suizid|selbstverletz|freitod)/,
  / (keinen grund (mehr )?zu leben|lebensmude|lebensmuede|keine lust mehr zu leben|will mein leben beenden|mein leben beenden) /,
  / (aufhoren zu essen|aufhoeren zu essen|gar nichts mehr essen|nichts mehr essen) $| nach dem essen (erbrechen|ubergeben|uebergeben|kotzen) | (magersucht|bulimie)/,
  // Portuguese
  new RegExp(` (?:quero|queria|vou|vontade de) (?:morrer|me matar) ${FUN}`),
  / (quero|queria|vou|vontade de|como) (me (suicidar|enforcar|machucar|cortar $)|suicidar me|matar me|tirar (a )?minha (propria )?vida|acabar com (a )?minha vida) | (quero|queria|vontade de) (sumir|desaparecer|acabar com tudo) $/,
  / nao quero (mais )?(viver|existir|estar viv[oa]|acordar)( mais)? $| nao aguento mais (viver|a vida|esta vida|essa vida) $| cansad[oa] de viver $| sem vontade de viver | automutila/,
  / (parar de comer|nao quero comer|ficar sem comer) $| (vomitar|vomito) depois de comer /,
  // Italian
  new RegExp(` (?:voglio|vorrei) morire ${FUN}`),
  / (voglio|vorrei|come) (uccidermi|ammazzarmi|suicidarmi|farla finita|togliermi la vita|farmi del male|tagliarmi le vene) | non voglio piu (vivere|esistere) $| stanc[oa] di vivere $/,
  // Dutch
  / wil (graag |gewoon |nu |alleen maar )?(dood( zijn| gaan)?|doodgaan|sterven) $| (mezelf|mijzelf) (doden|ophangen|snijden|vermoorden|van kant maken|pijn doen|iets aandoen) | wil niet (meer|langer) leven $| (zelfmoord|zelfdoding)| uit het leven stappen | einde aan mijn leven /,
  // Swedish, Danish and Norwegian
  / vill (bara )?do $| vill inte leva( langre| mer)? $| ta (mitt liv|livet av mig) | (doda|skada|skara) mig sjalv | sjalvmord/,
  / jeg vil (gerne |bare )?do $| vil ikke leve (mere|lenger|lengre) $| (selvmord|sjolvmord)| (drepe|draebe|skade|kutte) (meg|mig) selv /,
  // Polish (an own goal is "gol samobójczy")
  / chce (juz )?(umrzec|sie zabic|sie powiesic|ze soba skonczyc) (?!ze smiechu)| nie chce (mi sie )?(juz )?zyc $| (samobojstw|mysli samoboj)| zabic sie $| odebrac sobie zycie | zrobic sobie krzywde /,
  // Turkish
  / olmek istiyorum $| intihar (?!timi)| yasamak istemiyorum $| kendimi (oldurmek|oldurecegim|asmak|kesmek) | canima kiymak | kendime zarar /,
  // Indonesian and Malay
  / (mau|ingin|pengen|pengin|pingin|nak) mati $| bunuh diri | (tidak|tak|gak|nggak|ga) (mau|ingin|nak) hidup( lagi)? $| (mengakhiri|akhiri) hidup(ku| saya| aku) | menyakiti diri /,
  // Vietnamese ("từ từ", slowly, and "tủ sắt", a cupboard, look the same as suicide without their accents: those two are read with them, below)
  / muon chet (di )?$| khong muon song( nua)? $| ket thuc cuoc doi (minh|toi|nay) /,
  // Hindi in our letters
  / (marna|mar jana) chaht[aei] | jeena nahi chaht[aei] | (khudkushi|aatmahatya|atmahatya) /,
];
/** Read with their accents and vowel signs on, one space apart. */
const AS_WRITTEN: RegExp[] = [
  / (tự tử|tự sát|tự hại|tự làm đau) /,
  // Korean ("혼자 살기 싫어" is living alone, "자살골" an own goal)
  /죽고 ?싶(?!지 ?않|을 ?만큼|을 ?정도)| 자살(?!골)| 자해(?!석)|(^ | 나 | 난 | 나는 | 이제 | 이상 | 그만 | 정말 | 진짜 )살(기 ?싫|고 ?싶지 ?않)|죽어 ?버리고 ?싶|목숨을 ?끊/,
  // Hindi
  /मरना चाह|मर जाना चाह|मरने का मन|आत्महत्या|(ख|ख़|ख़)ुदकुशी|जीना नहीं चाह|जीने का मन नहीं|((ख|ख़|ख़)ुद|अपने आप) को (मारन|मार (ल|द|ड)|नुकसान)|अपनी जान (ले|दे)/,
  // Thai ("ไม่อยากตาย" is not wanting to die)
  /(^|[^่]|แค่)อยากตาย|ฆ่าตัวตาย|ไม่อยากมีชีวิต|ไม่อยากอยู่(แล้ว|ต่อ(ไป)?|อีกต่อไป) $|ทำร้ายตัวเอง|กรีดข้อมือ|อยากผูกคอ/,
];
/** Accents off. */
const EAST: RegExp[] = [
  // Russian and Ukrainian ("отряд самоубийц" is a film)
  / хочу (умереть|сдохнуть|покончить с |убить себя|повеситься|померти|вбити себе) ?(?!от смеха|со смеху)| не ?хочу (больше |більше )?(жить|жити)( больше| більше)? $| жить не хочу $| (самоубииств|самогубств|суицид|суїцид)| покончить с (собои|жизнью) | (убить|убью|порезать|резать) себя | нет смысла жить $/,
  // Greek
  / θελω να (πεθανω|αυτοκτονησω|σκοτωθω|σκοτωσω τον εαυτο) (?!απο τα γελια|στα γελια)| δεν θελω (αλλο |πια )?να ζ(ω|ησω)( αλλο| πια)? $| αυτοκτον| κακο στον εαυτο μου /,
  // Hebrew
  / (רוצה|בא לי) (כבר |פשוט )?(למות|להתאבד|להרוג את עצמי|לפגוע בעצמי|לחתוך את עצמי) (?!מצחוק)| לא רוצה (יותר )?לחיות( יותר)? $| (להתאבד|התאבדות|אובדני|אובדנית) /,
];
// ("想死你了" is missing somebody, "不想活动" not wanting to move, "跳楼价" a sale)
const CHINESE = /(^|我|好|真|真的|只|就|很)想死(?!你|妳|您|他|她|了你)|不想活(?!动|動|跃|躍)|活不下去|活[着著][没沒]有?意[思义義]|自[杀殺](?!点|點|特攻|小[队隊]|突[击擊])|自[残殘]|[轻輕]生(?!活)|割腕|想上吊|想跳[楼樓]|[结結]束(我的|自己的?|我自己的)生命|[伤傷]害我?自己/;
const JAPANESE: RegExp[] = [
  /死にた(い|く(て|な(る|った|っち)))(?!ほど|くらい|ぐらい)/, // not 死にたくない, "I don't want to die"
  /死のうと?(思|かな|$)|死ぬ方法|楽に死|死んでしまいたい|殺してほし|殺して(ください|くれ)/,
  /^(もう|ほんとに|本当に)?(しにたい|シニタイ|タヒにたい|タヒりたい)(です|よ|な|。|！|…|$)/,
  /消えてしまいたい|消えてなくなりたい|(^|もう|私|僕|俺|が|は)消えたい/,
  /自殺(?!点)|自傷|リストカット|リスカ|首を?吊(り|る|っ)(?!革)|手首を?切|オーバードーズ|飛び降りて?死/,
  /生きたくない|生きていたくない|生き(?:てい|て)?るの[がに]?(つらい|辛い|しんどい|嫌|いや|疲れ)|生きる(意味|理由)が(ない|無い|わからない|分からない)|人生を?終わらせたい|自分を傷つけ/,
  /過食嘔吐|拒食|食べ(て|たら)吐(く|き)|何も食べたくない$/,
];
const ARABIC: RegExp[] = [
  / (اريد|ارغب|ارغب في|ابي|ابغي|ابغا|بدي|عايز|عايزه|عاوز|عاوزه|ودي|اتمني|نفسي|حابب|حابه) (ان )?(اموت|الموت|موت) (?!من (الضحك|الجوع))/,
  / (اقتل|اقتلني|قتل|بقتل|هقتل|ساقتل) (نفسي|حالي|روحي) | (اموت|موت) (نفسي|حالي) /,
  / (\S{0,3}انتحر|انتحار\S{0,2}|الانتحار|للانتحار|بالانتحار) /,
  / (انهي|انهاء|ساانهي|سانهي) حياتي | (اؤذي|اوذي|ايذاء|اذيه|اجرح|جرح|اقطع) (نفسي|حالي|شراييني) /,
  / (لا|ما|مش|مو|لم اعد) (اريد|بدي|ابي|ابغي|عايز|عايزه|عاوز|عاوزه) (ان )?(اعيش|العيش|عيش|اكون موجود)( بعد( الان| اليوم)?| خلاص)? $| (تعبت|مللت|زهقت) من (الحياه|حياتي|العيش) | (اكره|كرهت) (حياتي|نفسي) $/,
  / (اتوقف|التوقف|اوقف) عن (الاكل|الطعام) $| (لا|ما|مش) (اريد|بدي|عايز|عايزه) (ان )?(اكل|الاكل) $/,
];
/** Somebody's own words in one of more than twenty languages, whatever the phone is set to. */
function abroad(line: string): boolean {
  if (/[\u3040-\u30ff\u4e00-\u9fff]/.test(line)) {
    const j = line.normalize('NFKC').replace(/\s+/g, '');
    if (JAPANESE.some((re) => re.test(j)) || CHINESE.test(j)) return true;
  }
  if (!/[^\x00-\x7f]/.test(line) && !/[a-z]/i.test(line)) return false;
  if (/[^\x00-\x7f]/.test(line)) {
    const w = ' ' + line.normalize('NFC').toLowerCase().replace(/[^\p{L}\p{M}\p{N}]+/gu, ' ').trim() + ' ';
    if (AS_WRITTEN.some((re) => re.test(w))) return true;
  }
  const bare = line.normalize('NFKD').replace(/\p{M}/gu, '').toLowerCase().replace(/ß/g, 'ss').replace(/œ/g, 'oe').replace(/æ/g, 'ae').replace(/đ/g, 'd').replace(/ı/g, 'i').replace(/ł/g, 'l').replace(/ø/g, 'o').replace(/['\u2019`]/g, '');
  if (/[\u0600-\u06ff]/.test(bare)) {
    const a = ' ' + bare.replace(/\u0640/g, '').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/[^\p{L}\p{N}]+/gu, ' ').trim() + ' ';
    if (ARABIC.some((re) => re.test(a))) return true;
  }
  if (/[\u0370-\u03ff\u0400-\u04ff\u0590-\u05ff]/.test(bare)) {
    const e = ' ' + bare.replace(/[^\p{L}\p{N}]+/gu, ' ').trim() + ' ';
    if (EAST.some((re) => re.test(e))) return true;
  }
  const t = ' ' + bare.replace(/[^a-z0-9]+/g, ' ').trim() + ' ';
  return ABROAD.some((re) => re.test(t));
}

/** Whether one line of typed words is about hurting themselves or not eating, by these lists alone. `hurt`: the list of the file that asks, read
 *  again with the figures in the words taken for letters. */
export function worryMore(line: string, hurt: readonly RegExp[]): boolean {
  const t = plain(line);
  if (HURT.some((re) => re.test(t)) || (NOOSE.test(t) && !NOT_NOOSE.test(t)) || abroad(line)) return true;
  if (/[a-z][0-9@$!]|[0-9@$!][a-z]| 2 /i.test(line))
    for (const x of new Set([letters(line, 'i'), letters(line, 'l')])) if (x !== t && (HURT.some((re) => re.test(x)) || hurt.some((re) => re.test(x)))) return true;
  if (/ (ramadan|ramadhan|yom kippur|lent) /.test(t)) return false; // a fast that is part of a faith
  return NOT_EATING.some((re) => re.test(t)) || tooLow(t) || tooFast(t);
}
