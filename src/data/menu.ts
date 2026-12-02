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
};

export type CategoryId =
  | "pizze"
  | "panuozzo"
  | "antipasti"
  | "dolci"
  | "bevande"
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
        image: img("margherita"),
        alt: "Pizza Margherita",
      },
      {
        id: "puttanesca",
        name: "Puttanesca",
        description:
          "Sauce tomate San Marzano mijotée aux olives et aux câpres, filet d'anchois, tomate cerise, origan, zeste de citron",
        price: 95,
        image: img("puttanesca"),
        alt: "Pizza Puttanesca",
      },
      {
        id: "al-tonno",
        name: "Al Tonno & oignons caramélisés",
        description:
          "Base tomate San Marzano, mozzarella fior di latte, thon TAM ® (une dose unitaire ouverte pour chaque pizza), oignons caramélisés, câpres et origan",
        price: 100,
        image: img("al-tonno"),
        alt: "Pizza Al Tonno et oignons caramélisés",
      },
      {
        id: "diavola",
        name: "Diavola",
        spicy: true,
        description:
          "Sauce tomate San Marzano, mozzarella fior di latte, salami de bœuf piquant Amsellem ®, pecorino romano",
        price: 120,
        image: img("diavola"),
        alt: "Pizza Diavola",
      },
      {
        id: "regina",
        name: "Regina",
        description:
          "Sauce tomate San Marzano, mozzarella fior di latte, champignons de Paris frais, jambon de bœuf Amsellem ®, grana padano",
        price: 120,
        image: img("regina"),
        alt: "Pizza Regina",
      },
      {
        id: "capricciosa",
        name: "La Capricciosa",
        credit: "par feu Chef Kimo",
        description:
          "Sauce tomate San Marzano, mozzarella fior di latte, jambon de bœuf Amsellem ®, olives taggiasche, cœur d'artichaut grillé, champignons de Paris frais",
        price: 125,
        image: img("capricciosa"),
        alt: "Pizza La Capricciosa by feu Chef Kimo",
      },
      {
        id: "solo",
        name: "Solo",
        description:
          "Pesto alla genovese, mozzarella fior di latte, tomate cerise confite, stracciatella di burrata, parmigiano reggiano, amandes effilées",
        price: 125,
        image: img("solo"),
        alt: "Pizza Solo",
      },
      {
        id: "cinque-formaggi",
        name: "Cinque Formaggi",
        description:
          "Mozzarella fior di latte, ricotta, scamorza affumicata, gorgonzola, figues confites, crème de truffe, grana padano, noix concassées",
        price: 140,
        image: img("cinque-formaggi"),
        alt: "Pizza Cinque Formaggi",
      },
      {
        id: "pistacchio",
        name: "Pistacchio",
        description:
          "Pesto alla genovese, mozzarella fior di latte, jambon de bœuf, stracciatella di burrata, pistaches concassées, basilic, huile d'olive vierge extra",
        price: 145,
        image: img("pistacchio"),
        alt: "Pizza Pistacchio",
      },
      {
        id: "truffly",
        name: "La Truffly",
        description:
          "Ricotta, mozzarella fior di latte, scamorza fumée, champignons de Paris frais, stracciatella, véritables copeaux de truffe, amandes concassées, zeste de citron",
        price: 175,
        image: img("truffly"),
        alt: "Pizza La Truffly",
      },
      {
        id: "bresaola",
        name: "Bresaola",
        credit: "par Chef Myriam Ettahri",
        description:
          "Mozzarella fior di latte, bresaola, stracciatella di burrata, parmesan, noisettes torréfiées, roquette fraîche, zeste de citron, huile d'olive extra vierge",
        price: 175,
        image: img("bresaola"),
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
          "Panuozzo napolitain garni de bresaola délicatement affinée, stracciatella di burrata crémeuse, roquette fraîche, tomates cerises confites, parmesan et une touche de citron",
        price: 115,
        image: `${img("pan-bresaola")}?v=2`,
        alt: "Panuozzo Bresaola",
      },
      {
        id: "dolce-parma",
        name: "Dolce Parma",
        description:
          "Panuozzo napolitain garni de jambon de bœuf fondant, stracciatella crémeuse, gorgonzola, figues confites et roquette fraîche",
        price: 109,
        image: `${img("dolce-parma")}?v=2`,
        alt: "Panuozzo Dolce Parma",
      },
      {
        id: "tricolore",
        name: "Tricolore Vege",
        description:
          "Panuozzo napolitain garni de pesto alla genovese, légumes grillés (poivrons, aubergines et courgettes), tomates confites, stracciatella crémeuse, copeaux de parmesan, éclats de pistaches, roquette fraîche, huile d'olive extra vierge et un filet de sauce balsamique",
        price: 95,
        image: `${img("tricolore")}?v=2`,
        alt: "Panuozzo Tricolore Vege",
      },
      {
        id: "pan-tonno",
        name: "Tonno",
        description:
          "Panuozzo napolitain garni de thon entier, ricotta crémeuse, tomates cerises confites, roquette fraîche, câpres, zeste de citron et oignons confits",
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
        image: img("piccolini"),
        alt: "Piccolini",
      },
      {
        id: "lombardia",
        name: "Lombardia",
        description:
          "Bresaola, roquette, stracciatella di burrata, noisette concassees, olives taggiashe, Parmigiano Reggiano",
        price: 85,
        image: img("lombardia"),
        alt: "Lombardia",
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
        description:
          "Pizza dessert signature au chocolat Patchi, nappée selon votre choix : amande, pistache, noisette ou mixte. Sur une base napolitaine moelleuse et légèrement croustillante.",
        price: 80,
        image: img("dolce-chocolat"),
        alt: "Dolce Chocolat by Patchi",
      },
      {
        id: "gelato",
        name: "Gelato al pistacchio",
        description: "Véritable pistache, aucun arôme ajouté.",
        price: 70,
        image: img("gelato"),
        alt: "Gelato al pistacchio",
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
];

export const navItems: { id: CategoryId; label: string }[] = [
  ...categories.map((category) => ({ id: category.id, label: category.label })),
  { id: "contact", label: "Contact" },
];

export function findCategory(id: string): Category | undefined {
  return categories.find((category) => category.id === id);
}

export function ingredientChips(description: string): string[] {
  if (!description) return [];
  const parts = description
    .split(/[,،]/)
    .map((part) => part.trim().replace(/\.$/, ""))
    .filter((part) => part.length > 0);
  if (parts.length < 2 || parts.some((part) => part.length > 36)) return [];
  return parts.slice(0, 5);
}
