export type MotionKind = "pizza" | "folded" | "plate" | "dessert" | "bottle";

export type Product = {
  id: string;
  name: string;
  credit?: string;
  spicy?: boolean;
  description: string;
  price: number;
  priceLabel?: string;
  image: string;
  alt: string;
  frame?: "hero";
  bestSeller?: boolean;
  soldOut?: boolean;
  isNew?: boolean;
  visible?: boolean;
  i18n?: Partial<Record<"en" | "es" | "it" | "ar", { name: string; description: string; alt: string }>>;
};

export type CategoryId =
  | "pizze"
  | "panuozzo"
  | "antipasti"
  | "dolci"
  | "bevande"
  | "epicerie"
  | "contact";

export type Category = {
  id: Exclude<CategoryId, "contact">;
  label: string;
  motion: MotionKind;
  note?: string;
  products: Product[];
};

const img = (id: string) => `/media/${id}.webp`;

export const categories: Category[] = [
  {
    id: "pizze",
    label: "Pizze",
    motion: "pizza",
    note: "Dips pour les croûtes — crème de truffe noire 10 MAD · pesto alla genovese 7 MAD · crème ricotta 7 MAD.",
    products: [
      {
        id: "margherita",
        name: "Margherita",
        description:
          "Sauce tomate San Marzano, mozzarella fior di latte, parmigiano reggiano, basilic, huile d'olive",
        price: 90,
        image: `${img("margherita")}?v=7`,
        alt: "Pizza Margherita",
      },
      {
        id: "puttanesca",
        name: "Puttanesca",
        description:
          "Sauce tomate San Marzano, filets d'anchois, olives taggiasche, tomates cerise, câpres, ail, origan, zeste de citron",
        price: 95,
        image: `${img("puttanesca")}?v=6`,
        alt: "Pizza Puttanesca",
      },
      {
        id: "al-tonno",
        name: "Al Tonno & oignons caramélisés",
        description:
          "Base tomate San Marzano, mozzarella fior di latte, thon TAM ®, oignons caramélisés, câpres, origan",
        price: 100,
        image: `${img("al-tonno")}?v=5`,
        alt: "Pizza Al Tonno et oignons caramélisés",
      },
      {
        id: "melanzane",
        name: "Melanzane",
        description:
          "Sauce tomate San Marzano, aubergine, ricotta, mozzarella fior di latte, grana padano, tomates cerises, thym, huile d'olive extra vierge",
        price: 105,
        image: `${img("melanzane")}?v=5`,
        alt: "Pizza Melanzane",
      },
      {
        id: "diavola",
        name: "Diavola",
        spicy: true,
        description:
          "Sauce tomate San Marzano, mozzarella fior di latte, salami de bœuf piquant Amsellem ®, pecorino romano",
        price: 120,
        image: `${img("diavola")}?v=6`,
        alt: "Pizza Diavola",
      },
      {
        id: "regina",
        name: "Regina",
        description:
          "Sauce tomate San Marzano, mozzarella fior di latte, champignons de Paris frais, jambon de bœuf Amsellem ®, grana padano",
        price: 120,
        image: `${img("regina")}?v=5`,
        alt: "Pizza Regina",
      },
      {
        id: "capricciosa",
        name: "La Capricciosa",
        credit: "par feu Chef Kimo",
        description:
          "Sauce tomate San Marzano, mozzarella fior di latte, jambon de bœuf Amsellem ®, olives taggiasche, cœur d'artichaut grillé, champignons de Paris frais",
        price: 125,
        image: `${img("capricciosa")}?v=5`,
        alt: "Pizza La Capricciosa by feu Chef Kimo",
      },
      {
        id: "solo",
        name: "Solo",
        bestSeller: true,
        description:
          "Pesto alla genovese, mozzarella fior di latte, tomate cerise confite, stracciatella di burrata, parmigiano reggiano, amandes effilées",
        price: 125,
        image: `${img("solo")}?v=5`,
        alt: "Pizza Solo",
      },
      {
        id: "cinque-formaggi",
        name: "Cinque Formaggi",
        description:
          "Mozzarella fior di latte, ricotta, scamorza affumicata, gorgonzola, figues confites, crème de truffe, grana padano, noix concassées",
        price: 140,
        image: `${img("cinque-formaggi")}?v=5`,
        alt: "Pizza Cinque Formaggi",
      },
      {
        id: "pistacchio",
        name: "Pistacchio",
        description:
          "Pesto alla genovese, mozzarella fior di latte, jambon de bœuf, stracciatella di burrata, pistaches concassées, basilic, huile d'olive vierge extra",
        price: 145,
        image: `${img("pistacchio")}?v=5`,
        alt: "Pizza Pistacchio",
      },
      {
        id: "truffly",
        name: "La Truffly",
        description:
          "Ricotta, mozzarella fior di latte, scamorza fumée, champignons de Paris frais, stracciatella, véritables copeaux de truffe, amandes concassées, zeste de citron",
        price: 175,
        image: `${img("truffly")}?v=5`,
        alt: "Pizza La Truffly",
      },
      {
        id: "bresaola",
        name: "Bresaola",
        credit: "par Chef Myriam Ettahri",
        description:
          "Mozzarella fior di latte, bresaola, stracciatella di burrata, parmesan, noisettes torréfiées, roquette fraîche, zeste de citron, huile d'olive extra vierge",
        price: 175,
        image: `${img("bresaola")}?v=5`,
        alt: "Pizza Bresaola by Chef Myriam Ettahri",
      },
    ],
  },
  {
    id: "panuozzo",
    label: "Panuozzo",
    motion: "folded",
    note: "Servi avec chips. Menu midi : chips et boisson au choix, 89 MAD.",
    products: [
      {
        id: "pan-bresaola",
        name: "Bresaola",
        description:
          "Bresaola affinée, stracciatella di burrata, roquette fraîche, tomates cerises confites, parmesan, citron",
        price: 115,
        image: `${img("pan-bresaola")}?v=2`,
        alt: "Panuozzo Bresaola",
      },
      {
        id: "dolce-parma",
        name: "Dolce Parma",
        description:
          "Jambon de bœuf, stracciatella, gorgonzola, figues confites, roquette fraîche",
        price: 109,
        image: `${img("dolce-parma")}?v=2`,
        alt: "Panuozzo Dolce Parma",
      },
      {
        id: "tricolore",
        name: "Tricolore Vege",
        description:
          "Pesto alla genovese, poivrons, aubergines, courgettes, tomates confites, stracciatella, parmesan, pistaches, roquette, huile d'olive, balsamique",
        price: 95,
        image: `${img("tricolore")}?v=2`,
        alt: "Panuozzo Tricolore Vege",
      },
      {
        id: "pan-tonno",
        name: "Tonno",
        description:
          "Thon entier, ricotta, tomates cerises confites, roquette, câpres, zeste de citron, oignons confits",
        price: 89,
        image: `${img("pan-tonno")}?v=2`,
        alt: "Panuozzo Tonno",
      },
    ],
  },
  {
    id: "antipasti",
    label: "Antipasti",
    motion: "plate",
    products: [
      {
        id: "piccolini",
        name: "Piccolini",
        description:
          "Tomate cerise, Stracciatella di burrata, pesto alla genovese, parmigiano reggiano, huile d'olive",
        price: 65,
        image: `${img("piccolini")}?v=3`,
        alt: "Piccolini",
      },
      {
        id: "lombardia",
        name: "Lombardia",
        description:
          "Bresaola, roquette, stracciatella di burrata, noisette concassees, olives taggiashe, Parmigiano Reggiano",
        price: 85,
        image: `${img("lombardia")}?v=2`,
        alt: "Lombardia",
      },
      {
        id: "vitello-tonnato",
        name: "Vitello tonnato Papá",
        description: "Crème tonnato aux anchois, jambon de bœuf, figues confites, ricotta, câpres, basilic",
        price: 90,
        image: `${img("vitello-tonnato")}?v=2`,
        alt: "Vitello tonnato Papá",
        isNew: true,
      },
    ],
  },
  {
    id: "dolci",
    label: "Dolci",
    motion: "dessert",
    products: [
      {
        id: "tiramisu",
        name: "Tiramisu maison",
        description:
          "Mascarpone italien, café en grains, poudre cacao Veliche™, boudoirs, œufs pasteurisés",
        price: 70,
        image: `${img("tiramisu")}?v=3`,
        alt: "Tiramisu maison",
        frame: "hero",
      },
      {
        id: "dolce-chocolat",
        name: "Dolce Chocolat",
        credit: "par Patchi®",
        description: "Chocolat Patchi, amande, pistache, noisette, mixte",
        price: 80,
        image: img("dolce-chocolat"),
        alt: "Dolce Chocolat by Patchi",
        soldOut: true,
      },
      {
        id: "gelato",
        name: "Gelato al pistacchio",
        credit: "Fait maison",
        description: "Véritable pistache, 0 arôme artificiel, très léger sucre",
        price: 70,
        image: img("gelato"),
        alt: "Gelato al pistacchio fait maison",
      },
      {
        id: "gelato-vaniglia",
        name: "Gelato alla vaniglia",
        credit: "Fait maison",
        description: "Véritable gousse de vanille de Madagascar, 0 arôme artificiel, très léger sucre",
        price: 70,
        image: `${img("gelato-vaniglia")}?v=2`,
        alt: "Gelato alla vaniglia fait maison",
      },
      {
        id: "affogato",
        name: "Affogato",
        description: "Glace vanille maison avec de vraies gousses de Madagascar, espresso",
        price: 85,
        image: `${img("affogato")}?v=3`,
        alt: "Affogato",
        frame: "hero",
      },
    ],
  },
  {
    id: "bevande",
    label: "Bevande",
    motion: "bottle",
    products: [
      {
        id: "boissons",
        name: "Soda, eau, café",
        description: "",
        price: 25,
        priceLabel: "25-35 dhs",
        image: img("boissons"),
        alt: "Soda, eau et café",
      },
    ],
  },
  {
    id: "epicerie",
    label: "Épicerie",
    motion: "plate",
    products: [
      {
        id: "mozzarella-cerise",
        name: "Mozzarella cerise",
        description: "150 g net égoutté",
        price: 29,
        image: img("mozzarella-cerise"),
        alt: "Mozzarella cerise Solo",
      },
      {
        id: "stracciatella",
        name: "Stracciatella",
        description: "Nature, 250 g",
        price: 45,
        image: img("stracciatella"),
        alt: "Stracciatella Solo",
      },
    ],
  },
];

export const navItems: { id: CategoryId; label: string }[] = [
  ...categories.map((category) => ({ id: category.id, label: category.label })),
  { id: "contact", label: "Contact" },
];

export function findCategory(id: string): Category | undefined {
  return categories.find((category) => category.id === id);
}

export const crustDips = [
  { id: "truffe", price: 10 },
  { id: "pesto", price: 7 },
  { id: "ricotta", price: 7 },
] as const;

export function ingredientChips(description: string): string[] {
  if (!description) return [];
  return description
    .split(/[,،]/)
    .map((part) => part.trim().replace(/[.;:]$/, ""))
    .filter((part) => part.length > 0);
}
