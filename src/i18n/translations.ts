import type { CategoryId } from "../data/menu";

export const languageIds = ["fr", "en", "es", "it", "ar"] as const;
export type Lang = (typeof languageIds)[number];

export const languageOptions: { id: Lang; code: string; name: string; dir: "ltr" | "rtl" }[] = [
  { id: "fr", code: "FR", name: "Français", dir: "ltr" },
  { id: "en", code: "EN", name: "English", dir: "ltr" },
  { id: "es", code: "ES", name: "Español", dir: "ltr" },
  { id: "it", code: "IT", name: "Italiano", dir: "ltr" },
  { id: "ar", code: "ع", name: "العربية", dir: "rtl" },
];

type FoodCategory = Exclude<CategoryId, "contact">;

export type Copy = {
  categories: Record<FoodCategory, string>;
  contact: string;
  navLabel: string;
  skip: string;
  drag: string;
  onlyOne: string;
  prev: string;
  next: string;
  spicy: string;
  bestSeller: string;
  soldOut: string;
  isNew: string;
  navNew: string;
  withChips: string;
  currency: string;
  addressLabel: string;
  phoneLabel: string;
  instagramLabel: string;
  hoursLabel: string;
  contactLead: string;
  mapTitle: string;
  closed: string;
  hoursSeason: string;
  days: { mon: string; tueThu: string; fri: string; sat: string; sun: string };
  notes: { pizze: string; panuozzo: string };
  crustDips: string;
  dips: { truffe: string; pesto: string; ricotta: string };
  langLabel: string;
};

export const copy: Record<Lang, Copy> = {
  fr: {
    categories: {
      pizze: "Pizze",
      panuozzo: "Panuozzo",
      antipasti: "Antipasti",
      dolci: "Dolci",
      bevande: "Bevande",
      epicerie: "Épicerie",
    },
    contact: "Contact",
    navLabel: "Catégories",
    skip: "Aller à la carte",
    drag: "Glisser pour parcourir",
    onlyOne: "Sélection unique",
    prev: "Produit précédent",
    next: "Produit suivant",
    spicy: "piquant",
    bestSeller: "Best-seller",
    soldOut: "En rupture",
    isNew: "Nouveau",
    navNew: "new",
    withChips: "Avec chips",
    currency: "MAD",
    addressLabel: "Adresse",
    phoneLabel: "Téléphone",
    instagramLabel: "Instagram",
    hoursLabel: "Horaires",
    contactLead: "Pizzeria napolitaine artisanale, Gauthier, Casablanca.",
    mapTitle: "Localisation de Solo Pizzeria Napoletana, 9 rue Abou Faid El Mesri, Gauthier, Casablanca",
    closed: "Fermé",
    hoursSeason: "Automne – hiver",
    days: { mon: "Lundi", tueThu: "Mardi – jeudi", fri: "Vendredi", sat: "Samedi", sun: "Dimanche" },
    notes: {
      pizze: "Dips pour les croûtes — crème de truffe noire 10 MAD · pesto alla genovese 7 MAD · crème ricotta 7 MAD.",
      panuozzo: "Servi avec chips. Menu midi : chips et boisson au choix, 89 MAD.",
    },
    crustDips: "Pour les croûtes",
    dips: { truffe: "Truffe noire", pesto: "Pesto", ricotta: "Ricotta" },
    langLabel: "Langue",
  },
  en: {
    categories: {
      pizze: "Pizzas",
      panuozzo: "Panuozzo",
      antipasti: "Starters",
      dolci: "Desserts",
      bevande: "Drinks",
      epicerie: "Grocery",
    },
    contact: "Contact",
    navLabel: "Categories",
    skip: "Skip to the menu",
    drag: "Drag to browse",
    onlyOne: "Single selection",
    prev: "Previous item",
    next: "Next item",
    spicy: "spicy",
    bestSeller: "Best seller",
    soldOut: "Sold out",
    isNew: "New",
    navNew: "new",
    withChips: "With chips",
    currency: "MAD",
    addressLabel: "Address",
    phoneLabel: "Phone",
    instagramLabel: "Instagram",
    hoursLabel: "Hours",
    contactLead: "Artisan Neapolitan pizzeria, Gauthier, Casablanca.",
    mapTitle: "Location of Solo Pizzeria Napoletana, 9 rue Abou Faid El Mesri, Gauthier, Casablanca",
    closed: "Closed",
    hoursSeason: "Autumn – winter",
    days: { mon: "Monday", tueThu: "Tuesday – Thursday", fri: "Friday", sat: "Saturday", sun: "Sunday" },
    notes: {
      pizze: "Crust dips — black truffle cream 10 MAD · pesto alla genovese 7 MAD · ricotta cream 7 MAD.",
      panuozzo: "Served with chips. Lunch menu: chips and a drink of your choice, 89 MAD.",
    },
    crustDips: "For the crusts",
    dips: { truffe: "Black truffle", pesto: "Pesto", ricotta: "Ricotta" },
    langLabel: "Language",
  },
  es: {
    categories: {
      pizze: "Pizzas",
      panuozzo: "Panuozzo",
      antipasti: "Entrantes",
      dolci: "Postres",
      bevande: "Bebidas",
      epicerie: "Despensa",
    },
    contact: "Contacto",
    navLabel: "Categorías",
    skip: "Ir a la carta",
    drag: "Desliza para ver",
    onlyOne: "Una sola opción",
    prev: "Producto anterior",
    next: "Producto siguiente",
    spicy: "picante",
    bestSeller: "La más vendida",
    soldOut: "Agotada",
    isNew: "Nuevo",
    navNew: "nuevo",
    withChips: "Con chips",
    currency: "MAD",
    addressLabel: "Dirección",
    phoneLabel: "Teléfono",
    instagramLabel: "Instagram",
    hoursLabel: "Horarios",
    contactLead: "Pizzería napolitana artesanal, Gauthier, Casablanca.",
    mapTitle: "Ubicación de Solo Pizzeria Napoletana, 9 rue Abou Faid El Mesri, Gauthier, Casablanca",
    closed: "Cerrado",
    hoursSeason: "Otoño – invierno",
    days: { mon: "Lunes", tueThu: "Martes – jueves", fri: "Viernes", sat: "Sábado", sun: "Domingo" },
    notes: {
      pizze: "Salsas para el borde — crema de trufa negra 10 MAD · pesto alla genovese 7 MAD · crema de ricotta 7 MAD.",
      panuozzo: "Servido con chips. Menú del mediodía: chips y bebida a elegir, 89 MAD.",
    },
    crustDips: "Para el borde",
    dips: { truffe: "Trufa negra", pesto: "Pesto", ricotta: "Ricotta" },
    langLabel: "Idioma",
  },
  it: {
    categories: {
      pizze: "Pizze",
      panuozzo: "Panuozzo",
      antipasti: "Antipasti",
      dolci: "Dolci",
      bevande: "Bevande",
      epicerie: "Dispensa",
    },
    contact: "Contatto",
    navLabel: "Categorie",
    skip: "Vai al menu",
    drag: "Trascina per sfogliare",
    onlyOne: "Selezione unica",
    prev: "Prodotto precedente",
    next: "Prodotto successivo",
    spicy: "piccante",
    bestSeller: "La più venduta",
    soldOut: "Esaurita",
    isNew: "Nuovo",
    navNew: "nuovo",
    withChips: "Con chips",
    currency: "MAD",
    addressLabel: "Indirizzo",
    phoneLabel: "Telefono",
    instagramLabel: "Instagram",
    hoursLabel: "Orari",
    contactLead: "Pizzeria napoletana artigianale, Gauthier, Casablanca.",
    mapTitle: "Posizione di Solo Pizzeria Napoletana, 9 rue Abou Faid El Mesri, Gauthier, Casablanca",
    closed: "Chiuso",
    hoursSeason: "Autunno – inverno",
    days: { mon: "Lunedì", tueThu: "Martedì – giovedì", fri: "Venerdì", sat: "Sabato", sun: "Domenica" },
    notes: {
      pizze: "Salse per il cornicione — crema di tartufo nero 10 MAD · pesto alla genovese 7 MAD · crema di ricotta 7 MAD.",
      panuozzo: "Servito con chips. Menu di mezzogiorno: chips e bevanda a scelta, 89 MAD.",
    },
    crustDips: "Per il cornicione",
    dips: { truffe: "Tartufo nero", pesto: "Pesto", ricotta: "Ricotta" },
    langLabel: "Lingua",
  },
  ar: {
    categories: {
      pizze: "البيتزا",
      panuozzo: "البانوتزو",
      antipasti: "المقبلات",
      dolci: "الحلويات",
      bevande: "المشروبات",
      epicerie: "البقالة",
    },
    contact: "التواصل",
    navLabel: "الأقسام",
    skip: "الانتقال إلى القائمة",
    drag: "اسحب للاستعراض",
    onlyOne: "خيار واحد",
    prev: "الصنف السابق",
    next: "الصنف التالي",
    spicy: "حار",
    bestSeller: "الأكثر مبيعاً",
    soldOut: "نفدت الكمية",
    isNew: "جديد",
    navNew: "جديد",
    withChips: "مع الشيبس",
    currency: "MAD",
    addressLabel: "العنوان",
    phoneLabel: "الهاتف",
    instagramLabel: "إنستغرام",
    hoursLabel: "أوقات العمل",
    contactLead: "بيتزيريا نابوليتانية حرفية، غوتييه، الدار البيضاء.",
    mapTitle: "موقع سولو بيتزيريا نابوليتانا، 9 زنقة أبو فيض المصري، غوتييه، الدار البيضاء",
    closed: "مغلق",
    hoursSeason: "الخريف – الشتاء",
    days: { mon: "الاثنين", tueThu: "الثلاثاء – الخميس", fri: "الجمعة", sat: "السبت", sun: "الأحد" },
    notes: {
      pizze: "صلصات للحواف — كريمة الكمأة السوداء 10 MAD · بيستو ألا جينوفيزي 7 MAD · كريمة الريكوتا 7 MAD.",
      panuozzo: "يُقدَّم مع الشيبس. قائمة الغداء: شيبس ومشروب حسب الاختيار، 89 MAD.",
    },
    crustDips: "للأطراف",
    dips: { truffe: "كمأة سوداء", pesto: "بيستو", ricotta: "ريكوتا" },
    langLabel: "اللغة",
  },
};

type ProductText = {
  name?: string;
  description?: string;
  credit?: string;
  alt?: string;
};

const en: Record<string, ProductText> = {
  "al-tonno": {
    name: "Al Tonno & caramelised onions",
    alt: "Al Tonno pizza with caramelised onions",
    description:
      "San Marzano tomato base, mozzarella fior di latte, TAM ® tuna, caramelised onions, capers, oregano",
  },
  melanzane: {
    description:
      "San Marzano tomato sauce, eggplant, ricotta, mozzarella fior di latte, Grana Padano, cherry tomatoes, thyme, extra virgin olive oil",
    alt: "Melanzane pizza",
  },
  margherita: {
    description: "San Marzano tomato sauce, mozzarella fior di latte, Parmigiano Reggiano, basil, olive oil",
  },
  puttanesca: {
    description:
      "San Marzano tomato sauce, anchovy fillets, taggiasche olives, cherry tomatoes, capers, garlic, oregano, lemon zest",
  },
  diavola: {
    description: "San Marzano tomato sauce, mozzarella fior di latte, spicy Amsellem ® beef salami, Pecorino Romano",
  },
  regina: {
    description:
      "San Marzano tomato sauce, mozzarella fior di latte, fresh button mushrooms, Amsellem ® beef ham, Grana Padano",
  },
  capricciosa: {
    credit: "by the late Chef Kimo",
    alt: "La Capricciosa pizza by the late Chef Kimo",
    description:
      "San Marzano tomato sauce, mozzarella fior di latte, Amsellem ® beef ham, taggiasche olives, grilled artichoke heart, fresh button mushrooms",
  },
  solo: {
    description:
      "Pesto alla genovese, mozzarella fior di latte, confit cherry tomatoes, stracciatella di burrata, Parmigiano Reggiano, flaked almonds",
  },
  "cinque-formaggi": {
    description:
      "Mozzarella fior di latte, ricotta, smoked scamorza, gorgonzola, candied figs, truffle cream, Grana Padano, crushed walnuts",
  },
  pistacchio: {
    description:
      "Pesto alla genovese, mozzarella fior di latte, beef ham, stracciatella di burrata, crushed pistachios, basil, extra virgin olive oil",
  },
  truffly: {
    description:
      "Ricotta, mozzarella fior di latte, smoked scamorza, fresh button mushrooms, stracciatella, real truffle shavings, crushed almonds, lemon zest",
  },
  bresaola: {
    credit: "by Chef Myriam Ettahri",
    alt: "Bresaola pizza by Chef Myriam Ettahri",
    description:
      "Mozzarella fior di latte, bresaola, stracciatella di burrata, parmesan, toasted hazelnuts, fresh rocket, lemon zest, extra virgin olive oil",
  },
  "pan-bresaola": {
    alt: "Bresaola panuozzo",
    description:
      "Aged bresaola, stracciatella di burrata, fresh rocket, confit cherry tomatoes, parmesan, lemon",
  },
  "dolce-parma": {
    alt: "Dolce Parma panuozzo",
    description: "Beef ham, stracciatella, gorgonzola, candied figs, fresh rocket",
  },
  tricolore: {
    name: "Tricolore Veg",
    alt: "Vegetarian tricolore panuozzo",
    description:
      "Pesto alla genovese, peppers, aubergine, courgette, confit tomatoes, stracciatella, parmesan, pistachios, rocket, olive oil, balsamic",
  },
  "pan-tonno": {
    alt: "Tuna panuozzo",
    description:
      "Whole tuna, ricotta, confit cherry tomatoes, fresh rocket, capers, lemon zest, confit onions",
  },
  "vitello-tonnato": {
    description: "Tonnato cream with anchovies, beef ham, candied figs, ricotta, capers, basil",
  },
  piccolini: {
    description: "Cherry tomatoes, stracciatella di burrata, pesto alla genovese, Parmigiano Reggiano, olive oil",
  },
  lombardia: {
    description: "Bresaola, rocket, stracciatella di burrata, crushed hazelnuts, taggiasche olives, Parmigiano Reggiano",
  },
  tiramisu: {
    name: "House tiramisu",
    alt: "House tiramisu",
    description: "Italian mascarpone, coffee beans, Veliche™ cocoa powder, ladyfingers, pasteurised eggs",
  },
  "dolce-chocolat": {
    credit: "by Patchi®",
    alt: "Dolce Chocolat by Patchi",
    description: "Patchi chocolate, almond, pistachio, hazelnut, mixed",
  },
  gelato: {
    credit: "House-made",
    description: "Real pistachio, 0 artificial flavouring, very lightly sweetened",
    alt: "House-made pistachio gelato",
  },
  "gelato-vaniglia": {
    credit: "House-made",
    description: "Real Madagascar vanilla pod, 0 artificial flavouring, very lightly sweetened",
    alt: "House-made vanilla gelato",
  },
  affogato: {
    description: "House vanilla ice cream with real Madagascar pods, espresso",
    alt: "Affogato",
  },
  boissons: { name: "Soda, water, coffee", alt: "Soda, water and coffee" },
  "mozzarella-cerise": {
    description: "150 g drained weight",
    alt: "Solo cherry mozzarella",
  },
  stracciatella: {
    description: "Plain, 250 g",
    alt: "Solo stracciatella",
  },
};

const es: Record<string, ProductText> = {
  "al-tonno": {
    name: "Al Tonno y cebollas caramelizadas",
    alt: "Pizza Al Tonno y cebollas caramelizadas",
    description:
      "Base de tomate San Marzano, mozzarella fior di latte, atún TAM ®, cebollas caramelizadas, alcaparras, orégano",
  },
  melanzane: {
    description:
      "Salsa de tomate San Marzano, berenjena, ricotta, mozzarella fior di latte, Grana Padano, tomates cherry, tomillo, aceite de oliva virgen extra",
    alt: "Pizza Melanzane",
  },
  margherita: {
    description: "Salsa de tomate San Marzano, mozzarella fior di latte, Parmigiano Reggiano, albahaca, aceite de oliva",
  },
  puttanesca: {
    description:
      "Salsa de tomate San Marzano, filetes de anchoa, aceitunas taggiasche, tomates cherry, alcaparras, ajo, orégano, ralladura de limón",
  },
  diavola: {
    description: "Salsa de tomate San Marzano, mozzarella fior di latte, salami de ternera picante Amsellem ®, Pecorino Romano",
  },
  regina: {
    description:
      "Salsa de tomate San Marzano, mozzarella fior di latte, champiñones frescos, jamón de ternera Amsellem ®, Grana Padano",
  },
  capricciosa: {
    credit: "del difunto chef Kimo",
    alt: "Pizza La Capricciosa del difunto chef Kimo",
    description:
      "Salsa de tomate San Marzano, mozzarella fior di latte, jamón de ternera Amsellem ®, aceitunas taggiasche, corazón de alcachofa a la parrilla, champiñones frescos",
  },
  solo: {
    description:
      "Pesto alla genovese, mozzarella fior di latte, tomate cherry confitado, stracciatella di burrata, Parmigiano Reggiano, almendras laminadas",
  },
  "cinque-formaggi": {
    description:
      "Mozzarella fior di latte, ricotta, scamorza ahumada, gorgonzola, higos confitados, crema de trufa, Grana Padano, nueces troceadas",
  },
  pistacchio: {
    description:
      "Pesto alla genovese, mozzarella fior di latte, jamón de ternera, stracciatella di burrata, pistachos troceados, albahaca, aceite de oliva virgen extra",
  },
  truffly: {
    description:
      "Ricotta, mozzarella fior di latte, scamorza ahumada, champiñones frescos, stracciatella, auténticas láminas de trufa, almendras troceadas, ralladura de limón",
  },
  bresaola: {
    credit: "de la chef Myriam Ettahri",
    alt: "Pizza bresaola de la chef Myriam Ettahri",
    description:
      "Mozzarella fior di latte, bresaola, stracciatella di burrata, parmesano, avellanas tostadas, rúcula fresca, ralladura de limón, aceite de oliva virgen extra",
  },
  "pan-bresaola": {
    alt: "Panuozzo de bresaola",
    description:
      "Bresaola madurada, stracciatella di burrata, rúcula fresca, tomates cherry confitados, parmesano, limón",
  },
  "dolce-parma": {
    alt: "Panuozzo Dolce Parma",
    description: "Jamón de ternera, stracciatella, gorgonzola, higos confitados, rúcula fresca",
  },
  tricolore: {
    name: "Tricolore vegetal",
    alt: "Panuozzo tricolore vegetal",
    description:
      "Pesto alla genovese, pimientos, berenjena, calabacín, tomates confitados, stracciatella, parmesano, pistachos, rúcula, aceite de oliva, balsámico",
  },
  "pan-tonno": {
    alt: "Panuozzo de atún",
    description:
      "Atún entero, ricotta, tomates cherry confitados, rúcula, alcaparras, ralladura de limón, cebollas confitadas",
  },
  "vitello-tonnato": {
    description: "Crema tonnato con anchoas, jamón de ternera, higos confitados, ricotta, alcaparras, albahaca",
  },
  piccolini: {
    description: "Tomate cherry, stracciatella di burrata, pesto alla genovese, Parmigiano Reggiano, aceite de oliva",
  },
  lombardia: {
    description: "Bresaola, rúcula, stracciatella di burrata, avellanas troceadas, aceitunas taggiasche, Parmigiano Reggiano",
  },
  tiramisu: {
    name: "Tiramisú casero",
    alt: "Tiramisú casero",
    description: "Mascarpone italiano, café en grano, cacao en polvo Veliche™, bizcochos de soletilla, huevos pasteurizados",
  },
  "dolce-chocolat": {
    credit: "de Patchi®",
    alt: "Dolce Chocolat de Patchi",
    description: "Chocolate Patchi, almendra, pistacho, avellana, mezcla",
  },
  gelato: {
    credit: "Casero",
    description: "Pistacho auténtico, 0 aroma artificial, muy poco azúcar",
    alt: "Helado de pistacho casero",
  },
  "gelato-vaniglia": {
    credit: "Casero",
    description: "Auténtica vaina de vainilla de Madagascar, 0 aroma artificial, muy poco azúcar",
    alt: "Helado de vainilla casero",
  },
  affogato: {
    description: "Helado de vainilla casero con vainas de Madagascar de verdad, espresso",
    alt: "Affogato",
  },
  boissons: { name: "Refresco, agua, café", alt: "Refresco, agua y café" },
  "mozzarella-cerise": {
    description: "150 g de peso escurrido",
    alt: "Mozzarella cereza Solo",
  },
  stracciatella: {
    description: "Natural, 250 g",
    alt: "Stracciatella Solo",
  },
};

const it: Record<string, ProductText> = {
  "al-tonno": {
    name: "Al Tonno e cipolle caramellate",
    alt: "Pizza al tonno e cipolle caramellate",
    description:
      "Base di pomodoro San Marzano, mozzarella fior di latte, tonno TAM ®, cipolle caramellate, capperi, origano",
  },
  melanzane: {
    description:
      "Salsa di pomodoro San Marzano, melanzane, ricotta, mozzarella fior di latte, Grana Padano, pomodorini, timo, olio extravergine d'oliva",
    alt: "Pizza Melanzane",
  },
  margherita: {
    description: "Salsa di pomodoro San Marzano, mozzarella fior di latte, Parmigiano Reggiano, basilico, olio d'oliva",
  },
  puttanesca: {
    description:
      "Salsa di pomodoro San Marzano, filetti di acciuga, olive taggiasche, pomodorini, capperi, aglio, origano, scorza di limone",
  },
  diavola: {
    description: "Salsa di pomodoro San Marzano, mozzarella fior di latte, salame di manzo piccante Amsellem ®, Pecorino Romano",
  },
  regina: {
    description:
      "Salsa di pomodoro San Marzano, mozzarella fior di latte, champignon freschi, prosciutto di manzo Amsellem ®, Grana Padano",
  },
  capricciosa: {
    credit: "del compianto chef Kimo",
    alt: "Pizza La Capricciosa del compianto chef Kimo",
    description:
      "Salsa di pomodoro San Marzano, mozzarella fior di latte, prosciutto di manzo Amsellem ®, olive taggiasche, cuore di carciofo grigliato, champignon freschi",
  },
  solo: {
    description:
      "Pesto alla genovese, mozzarella fior di latte, pomodorini confit, stracciatella di burrata, Parmigiano Reggiano, mandorle a lamelle",
  },
  "cinque-formaggi": {
    description:
      "Mozzarella fior di latte, ricotta, scamorza affumicata, gorgonzola, fichi canditi, crema di tartufo, Grana Padano, noci tritate",
  },
  pistacchio: {
    description:
      "Pesto alla genovese, mozzarella fior di latte, prosciutto di manzo, stracciatella di burrata, pistacchi tritati, basilico, olio extravergine di oliva",
  },
  truffly: {
    description:
      "Ricotta, mozzarella fior di latte, scamorza affumicata, champignon freschi, stracciatella, veri scaglie di tartufo, mandorle tritate, scorza di limone",
  },
  bresaola: {
    credit: "della chef Myriam Ettahri",
    alt: "Pizza bresaola della chef Myriam Ettahri",
    description:
      "Mozzarella fior di latte, bresaola, stracciatella di burrata, parmigiano, nocciole tostate, rucola fresca, scorza di limone, olio extravergine di oliva",
  },
  "pan-bresaola": {
    alt: "Panuozzo alla bresaola",
    description:
      "Bresaola stagionata, stracciatella di burrata, rucola fresca, pomodorini confit, parmigiano, limone",
  },
  "dolce-parma": {
    alt: "Panuozzo Dolce Parma",
    description: "Prosciutto di manzo, stracciatella, gorgonzola, fichi canditi, rucola fresca",
  },
  tricolore: {
    name: "Tricolore vegetale",
    alt: "Panuozzo tricolore vegetale",
    description:
      "Pesto alla genovese, peperoni, melanzane, zucchine, pomodori confit, stracciatella, parmigiano, pistacchi, rucola, olio d'oliva, balsamico",
  },
  "pan-tonno": {
    alt: "Panuozzo al tonno",
    description:
      "Tonno intero, ricotta, pomodorini confit, rucola, capperi, scorza di limone, cipolle confit",
  },
  "vitello-tonnato": {
    description: "Crema tonnata con acciughe, prosciutto di manzo, fichi canditi, ricotta, capperi, basilico",
  },
  piccolini: {
    description: "Pomodorini, stracciatella di burrata, pesto alla genovese, Parmigiano Reggiano, olio d'oliva",
  },
  lombardia: {
    description: "Bresaola, rucola, stracciatella di burrata, nocciole tritate, olive taggiasche, Parmigiano Reggiano",
  },
  tiramisu: {
    name: "Tiramisù della casa",
    alt: "Tiramisù della casa",
    description: "Mascarpone italiano, caffè in grani, cacao in polvere Veliche™, savoiardi, uova pastorizzate",
  },
  "dolce-chocolat": {
    credit: "di Patchi®",
    alt: "Dolce Chocolat di Patchi",
    description: "Cioccolato Patchi, mandorla, pistacchio, nocciola, misto",
  },
  gelato: {
    credit: "Fatto in casa",
    description: "Pistacchio vero, 0 aroma artificiale, pochissimo zucchero",
    alt: "Gelato al pistacchio fatto in casa",
  },
  "gelato-vaniglia": {
    credit: "Fatto in casa",
    description: "Vera bacca di vaniglia del Madagascar, 0 aroma artificiale, pochissimo zucchero",
    alt: "Gelato alla vaniglia fatto in casa",
  },
  affogato: {
    description: "Gelato alla vaniglia della casa con vere bacche di Madagascar, espresso",
    alt: "Affogato",
  },
  boissons: { name: "Bibita, acqua, caffè", alt: "Bibita, acqua e caffè" },
  "mozzarella-cerise": {
    description: "150 g di peso sgocciolato",
    alt: "Mozzarella ciliegina Solo",
  },
  stracciatella: {
    description: "Naturale, 250 g",
    alt: "Stracciatella Solo",
  },
};

const ar: Record<string, ProductText> = {
  "al-tonno": {
    name: "آل تونو والبصل المكرمل",
    alt: "بيتزا آل تونو والبصل المكرمل",
    description:
      "قاعدة طماطم سان مارزانو، موتساريلا فيور دي لاتيه، تونة TAM ®، بصل مكرمل، قبار، أوريغانو",
  },
  melanzane: {
    description:
      "صلصة طماطم سان مارزانو، باذنجان، ريكوتا، موتساريلا فيور دي لاتيه، غرانا بادانو، طماطم كرزية، زعتر، زيت زيتون بكر ممتاز",
    alt: "بيتزا ميلانزاني",
  },
  margherita: {
    description: "صلصة طماطم سان مارزانو، موتساريلا فيور دي لاتيه، بارميزان ريجيانو، ريحان، زيت زيتون",
  },
  puttanesca: {
    description: "صلصة طماطم سان مارزانو، فيليه أنشوجة، زيتون تادجاسكي، طماطم كرزية، قبار، ثوم، أوريغانو، بشر الليمون",
  },
  diavola: {
    description: "صلصة طماطم سان مارزانو، موتساريلا فيور دي لاتيه، سلامي بقر حار أمسيلام ®، بيكورينو رومانو",
  },
  regina: {
    description: "صلصة طماطم سان مارزانو، موتساريلا فيور دي لاتيه، فطر باريسي طازج، لحم بقر مدخن أمسيلام ®، غرانا بادانو",
  },
  capricciosa: {
    credit: "من الشيف الراحل كيمو",
    alt: "بيتزا لا كابريتشوزا من الشيف الراحل كيمو",
    description:
      "صلصة طماطم سان مارزانو، موتساريلا فيور دي لاتيه، لحم بقر مدخن أمسيلام ®، زيتون تادجاسكي، قلب خرشوف مشوي، فطر باريسي طازج",
  },
  solo: {
    description: "بيستو ألا جينوفيزي، موتساريلا فيور دي لاتيه، طماطم كرزية كونفي، ستراتشاتيلا دي بوراتا، بارميزان ريجيانو، لوز مبشور",
  },
  "cinque-formaggi": {
    description: "موتساريلا فيور دي لاتيه، ريكوتا، سكامورتسا مدخنة، غورغونزولا، تين محلى، كريمة الكمأة، غرانا بادانو، جوز مجروش",
  },
  pistacchio: {
    description:
      "بيستو ألا جينوفيزي، موتساريلا فيور دي لاتيه، لحم بقر مدخن، ستراتشاتيلا دي بوراتا، فستق مجروش، ريحان، زيت زيتون بكر",
  },
  truffly: {
    description: "ريكوتا، موتساريلا فيور دي لاتيه، سكامورتسا مدخنة، فطر طازج، ستراتشاتيلا، رقائق كمأة حقيقية، لوز مجروش، بشر الليمون",
  },
  bresaola: {
    credit: "من الشيف مريم الطاهري",
    alt: "بيتزا البريساولا من الشيف مريم الطاهري",
    description:
      "موتساريلا فيور دي لاتيه، بريساولا، ستراتشاتيلا دي بوراتا، بارميزان، بندق محمص، جرجير طازج، بشر الليمون، زيت زيتون بكر",
  },
  "pan-bresaola": {
    alt: "بانوتزو بالبريساولا",
    description: "بريساولا معتّقة، ستراتشاتيلا دي بوراتا، جرجير طازج، طماطم كرزية كونفي، بارميزان، ليمون",
  },
  "dolce-parma": {
    alt: "بانوتزو دولتشي بارما",
    description: "لحم بقر، ستراتشاتيلا، غورغونزولا، تين محلى، جرجير طازج",
  },
  tricolore: {
    name: "تريكولوري نباتي",
    alt: "بانوتزو تريكولوري نباتي",
    description:
      "بيستو ألا جينوفيزي، فلفل، باذنجان، كوسة، طماطم كونفي، ستراتشاتيلا، بارميزان، فستق، جرجير، زيت زيتون، بلسميك",
  },
  "pan-tonno": {
    alt: "بانوتزو بالتونة",
    description: "تونة كاملة، ريكوتا، طماطم كرزية كونفي، جرجير، قبار، بشر الليمون، بصل كونفي",
  },
  "vitello-tonnato": {
    name: "فيتيلو تونّاتو بابا",
    alt: "فيتيلو تونّاتو بابا",
    description: "كريمة التونّاتو بالأنشوجة، لحم بقر، تين محلى، ريكوتا، قبار، ريحان",
  },
  piccolini: {
    description: "طماطم كرزية، ستراتشاتيلا دي بوراتا، بيستو ألا جينوفيزي، بارميزان ريجيانو، زيت زيتون",
  },
  lombardia: {
    description: "بريساولا، جرجير، ستراتشاتيلا دي بوراتا، بندق مجروش، زيتون تادجاسكي، بارميزان ريجيانو",
  },
  tiramisu: {
    name: "تيراميسو منزلي",
    alt: "تيراميسو منزلي",
    description: "ماسكاربوني إيطالي، بن القهوة، كاكاو فيليش™، بسكويت السافوياردي، بيض مبستر",
  },
  "dolce-chocolat": {
    credit: "من باتشي®",
    alt: "دولتشي شوكولا من باتشي",
    description: "شوكولا باتشي، لوز، فستق، بندق، مزيج",
  },
  gelato: {
    credit: "منزلي",
    description: "فستق حقيقي، 0 نكهة اصطناعية، سكر خفيف جداً",
    alt: "جيلاتو بالفستق منزلي",
  },
  "gelato-vaniglia": {
    credit: "منزلي",
    description: "قرن فانيلا مدغشقر الحقيقي، 0 نكهة اصطناعية، سكر خفيف جداً",
    alt: "جيلاتو بالفانيلا منزلي",
  },
  affogato: {
    description: "مثلجات فانيلا منزلية بحبوب مدغشقر الحقيقية، إسبريسو",
    alt: "أفوغاتو",
  },
  boissons: { name: "مشروب غازي، ماء، قهوة", alt: "مشروب غازي وماء وقهوة" },
  "mozzarella-cerise": {
    name: "موزاريلا كرزية",
    description: "150 غ وزن مصفّى",
    alt: "موزاريلا كرزية من سولو",
  },
  stracciatella: {
    name: "ستراتشاتيلا",
    description: "طبيعية، 250 غ",
    alt: "ستراتشاتيلا من سولو",
  },
};

export const productCopy: Record<Exclude<Lang, "fr">, Record<string, ProductText>> = {
  en,
  es,
  it,
  ar,
};
