/**
 * Every word the interface says, in each language it offers.
 *
 * Strings that take a value are functions rather than templates with placeholders:
 * the compiler then checks that each language supplies the value, and word order can
 * differ per language without a format mini-language to parse.
 */
export interface UiStrings {
  dir: "ltr" | "rtl";

  title: string;

  robotIdle: string;
  robotReading: string;
  robotThinking: string;
  robotSpam: string;
  robotSafe: string;

  messageLabel: string;
  messagePlaceholder: string;
  messageRequired: string;
  messageTooLong: (max: number) => string;
  check: string;
  checking: string;
  translating: string;

  languageLabel: string;
  languageSearch: string;
  languageEmpty: string;
  languageLoading: string;

  spamScore: string;
  notSpamScore: string;
  verdict: string;
  spam: string;
  notSpam: string;
  cutoffAbove: (threshold: string) => string;
  cutoffBelow: (spamScore: string, threshold: string) => string;

  translatedFrom: (language: string) => string;
  translationNote: string;
  cleanedTitle: string;
  cleanedEmpty: string;
  cleanedNote: string;

  apiUnreachable: (url: string) => string;
}

export const UI_STRINGS: Record<string, UiStrings> = {
  en: {
    dir: "ltr",
    title: "SMS Spam Detector",
    robotIdle: "Ready when you are",
    robotReading: "Reading your message…",
    robotThinking: "Analysing…",
    robotSpam: "I think that's spam",
    robotSafe: "That one looks clean",
    messageLabel: "SMS message",
    messagePlaceholder: "Paste an SMS message here…",
    messageRequired: "Type or paste a message to check.",
    messageTooLong: (max) => `Keep it under ${max} characters.`,
    check: "Check",
    checking: "Checking…",
    translating: "Translating…",
    languageLabel: "Message language",
    languageSearch: "Search languages…",
    languageEmpty: "No language matches.",
    languageLoading: "Loading…",
    spamScore: "Spam score",
    notSpamScore: "Not spam score",
    verdict: "Verdict",
    spam: "Spam",
    notSpam: "Not spam",
    cutoffAbove: (t) => `The score is at or above the ${t} cut-off.`,
    cutoffBelow: (p, t) => `Its spam score is ${p}, below the ${t} cut-off.`,
    translatedFrom: (l) => `Translated from ${l}`,
    translationNote:
      "The model reads English only, so it scored the translation. A loose translation can change the result.",
    cleanedTitle: "What the model actually read",
    cleanedEmpty: "nothing left after cleaning",
    cleanedNote:
      "Links, phone numbers, money amounts and digits become tokens before scoring, exactly as in training.",
    apiUnreachable: (url) => `Cannot reach the API at ${url}. Is it running?`,
  },

  rw: {
    dir: "ltr",
    title: "Kureba niba SMS yizewe",
    robotIdle: "Ndategereje",
    robotReading: "Ndasoma ubutumwa bwawe…",
    robotThinking: "Ndasesengura…",
    robotSpam: "Ndibwira ko SMS itizewe",
    robotSafe: "Iyi SMS irizewe",
    messageLabel: "Ubutumwa bugufi",
    messagePlaceholder: "Shyira ubutumwa hano…",
    messageRequired: "Andika cyangwa ushyire ubutumwa bugenzurwa.",
    messageTooLong: (max) => `Ntibigomba kurenza inyuguti ${max}.`,
    check: "Genzura",
    checking: "Ndagenzura…",
    translating: "Ndahindura…",
    languageLabel: "Ururimi rw'ubutumwa",
    languageSearch: "Shakisha indimi…",
    languageEmpty: "Nta rurimi ruhuye.",
    languageLoading: "Birimo gupakirwa…",
    spamScore: "Ikigero cyo kutizerwa",
    notSpamScore: "Ikigero cyo kwizerwa",
    verdict: "Umwanzuro",
    spam: "SMS ntago yizewe",
    notSpam: "SMS irizewe",
    cutoffAbove: (t) => `Ikigero cya spam kiri hejuru cyangwa kingana n'urugero rwa ${t}.`,
    cutoffBelow: (p, t) => `Ikigero cya spam ni ${p}, kiri munsi y'urugero rwa ${t}.`,
    translatedFrom: (l) => `Byahinduwe bivuye muri ${l}`,
    translationNote:
      "Iyi moderi isoma Icyongereza gusa, bityo yasesenguye ubuhinduzi. Ubuhinduzi butari bwo bushobora guhindura umwanzuro.",
    cleanedTitle: "Icyo moderi yasomye koko",
    cleanedEmpty: "nta kintu gisigaye nyuma yo gusukura",
    cleanedNote:
      "Amahuza, nimero za telefoni, amafaranga n'imibare bihinduka ibimenyetso mbere yo gusesengura, nk'uko byagenze mu myitozo.",
    apiUnreachable: (url) => `Ntibishoboka kugera kuri API kuri ${url}. Ese irakora?`,
  },

  fr: {
    dir: "ltr",
    title: "Détecteur de SMS indésirables",
    robotIdle: "Prêt quand vous voulez",
    robotReading: "Je lis votre message…",
    robotThinking: "Analyse en cours…",
    robotSpam: "Je pense que c'est du spam",
    robotSafe: "Celui-ci a l'air sain",
    messageLabel: "Message SMS",
    messagePlaceholder: "Collez un SMS ici…",
    messageRequired: "Saisissez ou collez un message à vérifier.",
    messageTooLong: (max) => `Restez sous ${max} caractères.`,
    check: "Vérifier",
    checking: "Vérification…",
    translating: "Traduction…",
    languageLabel: "Langue du message",
    languageSearch: "Rechercher une langue…",
    languageEmpty: "Aucune langue ne correspond.",
    languageLoading: "Chargement…",
    spamScore: "Score de spam",
    notSpamScore: "Score de confiance",
    verdict: "Verdict",
    spam: "Spam",
    notSpam: "Pas un spam",
    cutoffAbove: (t) => `Le score atteint ou dépasse le seuil de ${t}.`,
    cutoffBelow: (p, t) => `Son score de spam est de ${p}, sous le seuil de ${t}.`,
    translatedFrom: (l) => `Traduit depuis : ${l}`,
    translationNote:
      "Le modèle ne lit que l'anglais : il a donc évalué la traduction. Une traduction approximative peut changer le résultat.",
    cleanedTitle: "Ce que le modèle a réellement lu",
    cleanedEmpty: "il ne reste rien après le nettoyage",
    cleanedNote:
      "Les liens, numéros de téléphone, montants et chiffres deviennent des jetons avant l'évaluation, exactement comme à l'entraînement.",
    apiUnreachable: (url) => `Impossible de joindre l'API à ${url}. Est-elle démarrée ?`,
  },

  sw: {
    dir: "ltr",
    title: "Kigunduzi cha Spam za SMS",
    robotIdle: "Niko tayari",
    robotReading: "Ninasoma ujumbe wako…",
    robotThinking: "Ninachambua…",
    robotSpam: "Nadhani hii ni spam",
    robotSafe: "Huu unaonekana salama",
    messageLabel: "Ujumbe wa SMS",
    messagePlaceholder: "Bandika ujumbe wa SMS hapa…",
    messageRequired: "Andika au ubandike ujumbe wa kukagua.",
    messageTooLong: (max) => `Usizidi herufi ${max}.`,
    check: "Kagua",
    checking: "Inakagua…",
    translating: "Inatafsiri…",
    languageLabel: "Lugha ya ujumbe",
    languageSearch: "Tafuta lugha…",
    languageEmpty: "Hakuna lugha inayolingana.",
    languageLoading: "Inapakia…",
    spamScore: "Alama ya spam",
    notSpamScore: "Alama ya usalama",
    verdict: "Uamuzi",
    spam: "Spam",
    notSpam: "Si spam",
    cutoffAbove: (t) => `Alama iko sawa au juu ya kiwango cha ${t}.`,
    cutoffBelow: (p, t) => `Alama yake ya spam ni ${p}, chini ya kiwango cha ${t}.`,
    translatedFrom: (l) => `Imetafsiriwa kutoka ${l}`,
    translationNote:
      "Modeli husoma Kiingereza pekee, kwa hivyo ilikagua tafsiri. Tafsiri isiyo sahihi inaweza kubadilisha matokeo.",
    cleanedTitle: "Kile modeli ilichosoma hasa",
    cleanedEmpty: "hakuna kilichobaki baada ya kusafisha",
    cleanedNote:
      "Viungo, nambari za simu, kiasi cha fedha na tarakimu hubadilishwa kuwa alama kabla ya kukaguliwa, sawa na wakati wa mafunzo.",
    apiUnreachable: (url) => `Imeshindwa kufikia API kwenye ${url}. Je, inafanya kazi?`,
  },

  rn: {
    dir: "ltr",
    title: "Kugenzura Spam ya SMS",
    robotIdle: "Ndarindiriye",
    robotReading: "Ndiko ndasoma ubutumwa bwawe…",
    robotThinking: "Ndiko ndasesengura…",
    robotSpam: "Ndiyumvira ko ari spam",
    robotSafe: "Ubu butumwa busa neza",
    messageLabel: "Ubutumwa bugufi",
    messagePlaceholder: "Shira ubutumwa ng'aha…",
    messageRequired: "Andika canke ushire ubutumwa bwo kugenzura.",
    messageTooLong: (max) => `Ntibirenze inyuguti ${max}.`,
    check: "Genzura",
    checking: "Ndiko ndagenzura…",
    translating: "Ndiko ndahindura…",
    languageLabel: "Ururimi rw'ubutumwa",
    languageSearch: "Rondera ururimi…",
    languageEmpty: "Nta rurimi ruhuye.",
    languageLoading: "Biriko birapakirwa…",
    spamScore: "Amanota ya spam",
    notSpamScore: "Ikigero co kwizerwa",
    verdict: "Ingingo",
    spam: "Spam",
    notSpam: "Si spam",
    cutoffAbove: (t) => `Amanota ari hejuru canke angana n'urugero rwa ${t}.`,
    cutoffBelow: (p, t) => `Ikigero ca spam ni ${p}, kiri munsi y'urugero rwa ${t}.`,
    translatedFrom: (l) => `Vyahinduwe bivuye muri ${l}`,
    translationNote:
      "Iyi moderi isoma Icongereza gusa, ni co gituma yasesenguye impinduro. Impinduro itari yo ishobora guhindura ingingo.",
    cleanedTitle: "Ico moderi yasomye vy'ukuri",
    cleanedEmpty: "nta kintu gisigaye inyuma yo gusukura",
    cleanedNote:
      "Amahuza, inomero za terefone, amahera n'ibiharuro bihinduka ibimenyetso imbere yo gusesengura, nk'uko vyagenze mu myimenyerezo.",
    apiUnreachable: (url) => `Ntibishoboka gushika kuri API kuri ${url}. Mbega irakora?`,
  },

  lg: {
    dir: "ltr",
    title: "Ekikebera Spam za SMS",
    robotIdle: "Ndi mweteefuteefu",
    robotReading: "Nsoma obubaka bwo…",
    robotThinking: "Nnoonyereza…",
    robotSpam: "Ndowooza nti spam",
    robotSafe: "Buno bulabika bulungi",
    messageLabel: "Obubaka bwa SMS",
    messagePlaceholder: "Teeka obubaka bwa SMS wano…",
    messageRequired: "Wandiika oba teeka obubaka okukebera.",
    messageTooLong: (max) => `Tosukka bubonero ${max}.`,
    check: "Kebera",
    checking: "Nkebera…",
    translating: "Nvvuunula…",
    languageLabel: "Olulimi lw'obubaka",
    languageSearch: "Noonya olulimi…",
    languageEmpty: "Tewali lulimi lutuukagana.",
    languageLoading: "Etikkibwa…",
    spamScore: "Omuwendo gwa spam",
    notSpamScore: "Omuwendo gw'obwesigwa",
    verdict: "Ekisalwawo",
    spam: "Spam",
    notSpam: "Si spam",
    cutoffAbove: (t) => `Omuwendo guli ku oba waggulu w'ekipimo kya ${t}.`,
    cutoffBelow: (p, t) => `Omuwendo gwa spam guli ${p}, wansi w'ekipimo kya ${t}.`,
    translatedFrom: (l) => `Kivvuunuddwa okuva mu ${l}`,
    translationNote:
      "Omutindo gusoma Olungereza lwokka, bw'atyo gwakebera enkyusa. Enkyusa etali ntuufu esobola okukyusa ekivuddemu.",
    cleanedTitle: "Ekyo omutindo kye gwasoma",
    cleanedEmpty: "tewali kisigaddewo oluvannyuma lw'okulongoosa",
    cleanedNote:
      "Enkolagana, ennamba za ssimu, ssente n'ennamba bifuuka obubonero nga tebinnakeberwa, nga bwe kyali mu kutendeka.",
    apiUnreachable: (url) => `Tekisoboka kutuuka ku API ku ${url}. Erikola?`,
  },

  es: {
    dir: "ltr",
    title: "Detector de SMS spam",
    robotIdle: "Listo cuando quieras",
    robotReading: "Leyendo tu mensaje…",
    robotThinking: "Analizando…",
    robotSpam: "Creo que es spam",
    robotSafe: "Este parece limpio",
    messageLabel: "Mensaje SMS",
    messagePlaceholder: "Pega aquí un SMS…",
    messageRequired: "Escribe o pega un mensaje para comprobar.",
    messageTooLong: (max) => `No superes los ${max} caracteres.`,
    check: "Comprobar",
    checking: "Comprobando…",
    translating: "Traduciendo…",
    languageLabel: "Idioma del mensaje",
    languageSearch: "Buscar idioma…",
    languageEmpty: "Ningún idioma coincide.",
    languageLoading: "Cargando…",
    spamScore: "Puntuación de spam",
    notSpamScore: "Puntuación de confianza",
    verdict: "Veredicto",
    spam: "Spam",
    notSpam: "No es spam",
    cutoffAbove: (t) => `La puntuación alcanza o supera el umbral de ${t}.`,
    cutoffBelow: (p, t) => `Su puntuación de spam es ${p}, por debajo del umbral de ${t}.`,
    translatedFrom: (l) => `Traducido del ${l}`,
    translationNote:
      "El modelo solo lee inglés, así que evaluó la traducción. Una traducción imprecisa puede cambiar el resultado.",
    cleanedTitle: "Lo que el modelo leyó realmente",
    cleanedEmpty: "no queda nada tras la limpieza",
    cleanedNote:
      "Los enlaces, números de teléfono, importes y cifras se convierten en tokens antes de evaluar, igual que en el entrenamiento.",
    apiUnreachable: (url) => `No se puede conectar con la API en ${url}. ¿Está en marcha?`,
  },

  pt: {
    dir: "ltr",
    title: "Detetor de SMS spam",
    robotIdle: "Pronto quando quiser",
    robotReading: "A ler a sua mensagem…",
    robotThinking: "A analisar…",
    robotSpam: "Acho que é spam",
    robotSafe: "Esta parece limpa",
    messageLabel: "Mensagem SMS",
    messagePlaceholder: "Cole aqui uma SMS…",
    messageRequired: "Escreva ou cole uma mensagem para verificar.",
    messageTooLong: (max) => `Não ultrapasse os ${max} caracteres.`,
    check: "Verificar",
    checking: "A verificar…",
    translating: "A traduzir…",
    languageLabel: "Idioma da mensagem",
    languageSearch: "Procurar idioma…",
    languageEmpty: "Nenhum idioma corresponde.",
    languageLoading: "A carregar…",
    spamScore: "Pontuação de spam",
    notSpamScore: "Pontuação de confiança",
    verdict: "Veredicto",
    spam: "Spam",
    notSpam: "Não é spam",
    cutoffAbove: (t) => `A pontuação atinge ou ultrapassa o limiar de ${t}.`,
    cutoffBelow: (p, t) => `A sua pontuação de spam é ${p}, abaixo do limiar de ${t}.`,
    translatedFrom: (l) => `Traduzido de ${l}`,
    translationNote:
      "O modelo lê apenas inglês, por isso avaliou a tradução. Uma tradução pouco rigorosa pode mudar o resultado.",
    cleanedTitle: "O que o modelo leu de facto",
    cleanedEmpty: "não sobrou nada após a limpeza",
    cleanedNote:
      "Ligações, números de telefone, valores monetários e dígitos tornam-se tokens antes da avaliação, tal como no treino.",
    apiUnreachable: (url) => `Não é possível contactar a API em ${url}. Está a correr?`,
  },

  ar: {
    dir: "rtl",
    title: "كاشف الرسائل المزعجة",
    robotIdle: "جاهز متى شئت",
    robotReading: "أقرأ رسالتك…",
    robotThinking: "جارٍ التحليل…",
    robotSpam: "أعتقد أنها رسالة مزعجة",
    robotSafe: "تبدو هذه سليمة",
    messageLabel: "رسالة نصية",
    messagePlaceholder: "الصق رسالة نصية هنا…",
    messageRequired: "اكتب أو الصق رسالة للفحص.",
    messageTooLong: (max) => `لا تتجاوز ${max} حرفًا.`,
    check: "افحص",
    checking: "جارٍ الفحص…",
    translating: "جارٍ الترجمة…",
    languageLabel: "لغة الرسالة",
    languageSearch: "ابحث عن لغة…",
    languageEmpty: "لا توجد لغة مطابقة.",
    languageLoading: "جارٍ التحميل…",
    spamScore: "درجة الإزعاج",
    notSpamScore: "درجة الثقة",
    verdict: "الحكم",
    spam: "مزعجة",
    notSpam: "غير مزعجة",
    cutoffAbove: (t) => `الدرجة تساوي عتبة ${t} أو تتجاوزها.`,
    cutoffBelow: (p, t) => `درجة الإزعاج لديها ${p}، أقل من عتبة ${t}.`,
    translatedFrom: (l) => `مُترجمة من ${l}`,
    translationNote:
      "النموذج يقرأ الإنجليزية فقط، لذلك قيّم الترجمة. الترجمة غير الدقيقة قد تغيّر النتيجة.",
    cleanedTitle: "ما قرأه النموذج فعليًا",
    cleanedEmpty: "لم يتبق شيء بعد التنظيف",
    cleanedNote:
      "الروابط وأرقام الهواتف والمبالغ والأرقام تتحول إلى رموز قبل التقييم، تمامًا كما في التدريب.",
    apiUnreachable: (url) => `تعذّر الوصول إلى الواجهة البرمجية على ${url}. هل هي قيد التشغيل؟`,
  },

  de: {
    dir: "ltr",
    title: "SMS-Spam-Erkennung",
    robotIdle: "Bereit, wenn du es bist",
    robotReading: "Ich lese deine Nachricht…",
    robotThinking: "Analysiere…",
    robotSpam: "Ich halte das für Spam",
    robotSafe: "Die sieht sauber aus",
    messageLabel: "SMS-Nachricht",
    messagePlaceholder: "SMS hier einfügen…",
    messageRequired: "Gib eine Nachricht ein oder füge sie ein.",
    messageTooLong: (max) => `Bleib unter ${max} Zeichen.`,
    check: "Prüfen",
    checking: "Prüfe…",
    translating: "Übersetze…",
    languageLabel: "Sprache der Nachricht",
    languageSearch: "Sprache suchen…",
    languageEmpty: "Keine Sprache gefunden.",
    languageLoading: "Lädt…",
    spamScore: "Spam-Wert",
    notSpamScore: "Vertrauenswert",
    verdict: "Urteil",
    spam: "Spam",
    notSpam: "Kein Spam",
    cutoffAbove: (t) => `Der Wert liegt auf oder über der Schwelle von ${t}.`,
    cutoffBelow: (p, t) => `Ihr Spam-Wert liegt bei ${p}, unter der Schwelle von ${t}.`,
    translatedFrom: (l) => `Übersetzt aus dem ${l}`,
    translationNote:
      "Das Modell liest nur Englisch und hat daher die Übersetzung bewertet. Eine ungenaue Übersetzung kann das Ergebnis verändern.",
    cleanedTitle: "Was das Modell tatsächlich gelesen hat",
    cleanedEmpty: "nach der Bereinigung bleibt nichts übrig",
    cleanedNote:
      "Links, Telefonnummern, Geldbeträge und Ziffern werden vor der Bewertung zu Tokens – genau wie beim Training.",
    apiUnreachable: (url) => `Die API unter ${url} ist nicht erreichbar. Läuft sie?`,
  },

  zh: {
    dir: "ltr",
    title: "短信垃圾检测器",
    robotIdle: "随时待命",
    robotReading: "正在阅读你的消息…",
    robotThinking: "分析中…",
    robotSpam: "我认为这是垃圾短信",
    robotSafe: "这条看起来正常",
    messageLabel: "短信内容",
    messagePlaceholder: "在此粘贴短信…",
    messageRequired: "请输入或粘贴要检测的短信。",
    messageTooLong: (max) => `请控制在 ${max} 个字符以内。`,
    check: "检测",
    checking: "检测中…",
    translating: "翻译中…",
    languageLabel: "短信语言",
    languageSearch: "搜索语言…",
    languageEmpty: "没有匹配的语言。",
    languageLoading: "加载中…",
    spamScore: "垃圾分数",
    notSpamScore: "可信分数",
    verdict: "判定",
    spam: "垃圾短信",
    notSpam: "正常短信",
    cutoffAbove: (t) => `分数达到或超过 ${t} 的阈值。`,
    cutoffBelow: (p, t) => `其垃圾分数为 ${p}，低于 ${t} 的阈值。`,
    translatedFrom: (l) => `译自${l}`,
    translationNote: "模型只读英文，因此评分的是译文。译文不准确可能改变结果。",
    cleanedTitle: "模型实际读到的内容",
    cleanedEmpty: "清洗后没有剩余内容",
    cleanedNote: "链接、电话号码、金额和数字在评分前会变成标记，与训练时完全一致。",
    apiUnreachable: (url) => `无法连接 ${url} 上的 API。它在运行吗？`,
  },

  hi: {
    dir: "ltr",
    title: "एसएमएस स्पैम डिटेक्टर",
    robotIdle: "तैयार हूँ",
    robotReading: "आपका संदेश पढ़ रहा हूँ…",
    robotThinking: "विश्लेषण कर रहा हूँ…",
    robotSpam: "मुझे लगता है यह स्पैम है",
    robotSafe: "यह ठीक लगता है",
    messageLabel: "एसएमएस संदेश",
    messagePlaceholder: "यहाँ एसएमएस चिपकाएँ…",
    messageRequired: "जाँचने के लिए संदेश लिखें या चिपकाएँ।",
    messageTooLong: (max) => `${max} अक्षरों से कम रखें।`,
    check: "जाँचें",
    checking: "जाँच रहे हैं…",
    translating: "अनुवाद हो रहा है…",
    languageLabel: "संदेश की भाषा",
    languageSearch: "भाषा खोजें…",
    languageEmpty: "कोई भाषा नहीं मिली।",
    languageLoading: "लोड हो रहा है…",
    spamScore: "स्पैम स्कोर",
    notSpamScore: "भरोसे का स्कोर",
    verdict: "निर्णय",
    spam: "स्पैम",
    notSpam: "स्पैम नहीं",
    cutoffAbove: (t) => `स्कोर ${t} की सीमा पर या उससे ऊपर है।`,
    cutoffBelow: (p, t) => `इसका स्पैम स्कोर ${p} है, जो ${t} की सीमा से नीचे है।`,
    translatedFrom: (l) => `${l} से अनूदित`,
    translationNote:
      "मॉडल केवल अंग्रेज़ी पढ़ता है, इसलिए उसने अनुवाद को आँका। ढीला अनुवाद परिणाम बदल सकता है।",
    cleanedTitle: "मॉडल ने असल में क्या पढ़ा",
    cleanedEmpty: "सफ़ाई के बाद कुछ नहीं बचा",
    cleanedNote:
      "लिंक, फ़ोन नंबर, रक़म और अंक आँकने से पहले टोकन बन जाते हैं, ठीक वैसे ही जैसे प्रशिक्षण में।",
    apiUnreachable: (url) => `${url} पर API तक नहीं पहुँच सके। क्या यह चल रही है?`,
  },
};
