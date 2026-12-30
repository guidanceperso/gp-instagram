// Textes du générateur GP. Tout est d'inspiration : jamais de prédiction, de santé, d'argent ou de promesse.
export const SIGNS = ["Bélier","Taureau","Gémeaux","Cancer","Lion","Vierge","Balance","Scorpion","Sagittaire","Capricorne","Verseau","Poissons"];
export const GLYPHS = ["♈","♉","♊","♋","♌","♍","♎","♏","♐","♑","♒","♓"];
export const MONTHS = ["janvier","février","mars","avril","mai","juin","juillet","août","septembre","octobre","novembre","décembre"];

export const HOUSE = [
  "ton image et ta façon de démarrer",
  "ton argent et ta sécurité",
  "ta communication et tes proches",
  "ton foyer et ta famille",
  "ta créativité et tes amours",
  "ton quotidien, ton travail et ta santé",
  "tes relations et tes associations",
  "tes transformations et tes liens profonds",
  "tes études, tes voyages et ta vision du monde",
  "ta carrière et ta place",
  "tes amis et tes projets",
  "ton repos et ton intuition",
];
export const HOUSE_TIP = [
  "Affirme-toi avec douceur.",
  "Regarde ce qui te rassure vraiment.",
  "Une conversation peut débloquer une situation.",
  "Fais de ton foyer un refuge.",
  "Laisse de la place au plaisir et à la créativité.",
  "Une petite routine te fera du bien.",
  "Écoute l'autre, sans t'oublier.",
  "Lâche ce qui ne te sert plus.",
  "Ouvre ton horizon, même un peu.",
  "Avance d'un pas vers ton objectif.",
  "Un échange entre amis peut t'inspirer.",
  "Ménage-toi un temps de calme.",
];
export const MOON_KEY = ["Impulsion","Ancrage","Curiosité","Douceur","Éclat","Précision","Harmonie","Intensité","Élan","Rigueur","Originalité","Intuition"];
export const MOON_LINE = [
  "On a envie de démarrer et de trancher.",
  "On cherche du concret, du calme et du confort.",
  "La curiosité est vive, les échanges circulent.",
  "Les émotions sont à fleur de peau, on a besoin de douceur.",
  "On a envie de briller et d'être vu pour ce qu'on est.",
  "Le sens du détail est aiguisé, on trie et on range.",
  "On cherche l'équilibre et la belle entente.",
  "Les ressentis sont profonds, on va à l'essentiel.",
  "On a soif de large, de mouvement et de sens.",
  "On se met en ordre de marche, avec sérieux.",
  "L'envie de sortir du cadre se fait sentir.",
  "L'intuition parle plus fort que la logique.",
];
export const SUN_KEY = ["Initiative","Stabilité","Dialogue","Protection","Rayonnement","Organisation","Équilibre","Transformation","Expansion","Structure","Liberté","Inspiration"];
export const SUN_LINE = [
  "Une énergie de départ, directe et franche.",
  "Une énergie de patience, de plaisirs simples et de construction.",
  "Une énergie de curiosité, d'échanges et de légèreté.",
  "Une énergie de cocon, de soin et de mémoire.",
  "Une énergie de joie, de cœur et de confiance.",
  "Une énergie d'ordre, de précision et de service.",
  "Une énergie de lien, de justesse et d'harmonie.",
  "Une énergie de profondeur, de vérité et de mue.",
  "Une énergie d'ouverture, d'optimisme et d'aventure.",
  "Une énergie de cap, de patience et de responsabilité.",
  "Une énergie d'indépendance, d'idées et de collectif.",
  "Une énergie de rêve, d'empathie et de lâcher-prise.",
];

export const PHASES = [
  { max: 10, name: "Nouvelle Lune", emoji: "🌑" },
  { max: 80, name: "Lune croissante", emoji: "🌒" },
  { max: 100, name: "Premier quartier", emoji: "🌓" },
  { max: 170, name: "Lune gibbeuse croissante", emoji: "🌔" },
  { max: 190, name: "Pleine Lune", emoji: "🌕" },
  { max: 260, name: "Lune gibbeuse décroissante", emoji: "🌖" },
  { max: 280, name: "Dernier quartier", emoji: "🌗" },
  { max: 350, name: "Lune décroissante", emoji: "🌘" },
  { max: 361, name: "Nouvelle Lune", emoji: "🌑" },
];

export const HOOKS = [
  "Voici l'énergie de la journée pour chaque signe.",
  "Que dit le ciel aujourd'hui pour ton signe ?",
  "L'énergie du jour, signe par signe.",
  "Un petit repère pour ta journée, selon ton signe.",
  "Prends 30 secondes pour ton signe du jour.",
];
export const HASHTAGS = [
  "#astrologie","#horoscope","#horoscopedujour","#signesastro","#energiedujour","#lunedujour","#numerologie","#spiritualite",
  "#guidancespirituelle","#developpementpersonnel","#bienetre","#lune","#astro","#astrologiefrancaise","#cosmos","#intuition",
  "#belier","#taureau","#gemeaux","#cancer","#lion","#vierge","#balance","#scorpion","#sagittaire","#capricorne","#verseau","#poissons",
];

// Textes complets des vignettes (tutoiement).
export const MOON_LONG = [
  "La Lune en Bélier donne envie de démarrer, de trancher et d'y aller sans trop attendre. L'énergie est directe, un peu impatiente.",
  "La Lune en Taureau cherche le concret, le calme et le confort. On a envie de ralentir et de profiter de ce qui est simple.",
  "La Lune en Gémeaux rend curieux et bavard. Les idées vont vite, les échanges circulent, et on a besoin de changer d'air.",
  "La Lune en Cancer met les émotions à fleur de peau. On a besoin de douceur, de sécurité et de proches qui rassurent.",
  "La Lune en Lion donne envie de briller et d'être vu pour ce qu'on est. Le cœur est généreux et l'envie de créer, forte.",
  "La Lune en Vierge aiguise le sens du détail. On trie, on range, on améliore, et on se sent mieux quand les choses sont claires.",
  "La Lune en Balance cherche l'harmonie et la belle entente. On pèse le pour et le contre et on évite les conflits.",
  "La Lune en Scorpion rend les ressentis profonds et intenses. On va à l'essentiel et on repère vite ce qui sonne faux.",
  "La Lune en Sagittaire donne soif de large, de mouvement et de sens. L'humeur est optimiste, on a envie d'apprendre et de rêver grand.",
  "La Lune en Capricorne met en ordre de marche. On est plus sérieux, plus réaliste, et on avance à son rythme vers ce qui compte.",
  "La Lune en Verseau donne envie de sortir du cadre. On prend du recul, on pense autrement, et on a besoin de liberté.",
  "La Lune en Poissons rend sensible et rêveur. L'intuition parle plus fort que la logique, et le calme fait du bien.",
];
export const HOUSE_DETAIL = [
  "Tu as envie de te montrer tel que tu es. C'est une bonne journée pour affirmer ce que tu ressens, avec douceur.",
  "Tu regardes ce qui te rassure vraiment. Prends le temps de faire le point sur ce qui compte pour toi.",
  "Un message, un appel ou une idée peuvent changer l'ambiance. Dis simplement ce que tu penses.",
  "Tu as besoin de te sentir bien chez toi et entouré. Ton foyer, ta famille ou tes racines prennent de la place.",
  "L'envie de créer, de jouer et de ressentir se fait plus forte. Accorde-toi un moment pour ce qui te fait plaisir.",
  "Les petites habitudes prennent de l'importance. Un peu d'organisation te fait du bien, sans te mettre la pression.",
  "Les échanges à deux demandent de l'écoute et de la justesse. Pense à dire ce que tu attends, sans t'oublier.",
  "Certaines choses demandent à être dites ou laissées derrière toi. Écoute ce que tu ressens au fond.",
  "L'envie d'apprendre et de voir plus loin t'appelle. Une idée, un projet ou une lecture peut t'ouvrir un horizon.",
  "Tes ambitions et tes responsabilités passent au premier plan. Avance d'un pas concret vers ce qui compte pour toi.",
  "Les amis et les projets communs t'apportent un souffle nouveau. Un échange peut t'inspirer plus que tu ne l'imagines.",
  "Le besoin de calme et de silence se fait sentir. Ralentis, déconnecte un peu et laisse ton intuition parler.",
];
export const SIGN_NUANCE = [
  "Ton élan naturel t'aide à passer à l'action. Laisse-le s'exprimer, sans te presser.",
  "Ton sens du concret t'aide à rester stable. Fie-toi à ce qui est solide.",
  "Ta curiosité t'aide à saisir ce qui circule. Note tes idées, elles ont de la valeur.",
  "Ta sensibilité te guide : fais-lui confiance. Entoure-toi de ce qui te fait du bien.",
  "Ta générosité éclaire tout ce que tu touches. Montre ce que tu as de plus vrai.",
  "Ton sens du détail t'aide à bien faire. Pense aussi à te féliciter de ce qui est déjà fait.",
  "Ta recherche d'équilibre t'aide à choisir avec justesse. Écoute-toi autant que les autres.",
  "Ton intensité t'aide à aller à l'essentiel. Laisse aussi la place à la confiance.",
  "Ton optimisme te donne de l'élan. Garde un pied sur terre pour aller plus loin.",
  "Ta persévérance t'aide à tenir le cap. Autorise-toi aussi une vraie pause.",
  "Ton originalité apporte un autre regard. N'hésite pas à partager ta vision.",
  "Ton intuition t'aide à sentir ce qui est juste. Écoute-la sans chercher à tout expliquer.",
];
export const lc = (s) => s.charAt(0).toLowerCase() + s.slice(1);
