// All copy on this site comes from https://www.magicmillets.com/ unless a
// comment says otherwise. Keep it here so pages stay free of loose strings.

export const company = {
  name: "Magic Millets",
  legalName: "Magic Millets Pvt. Ltd.",
  strapline: "Ancient to Urban!!",
  since: 1959,
  aliases: "Also known as Millet, Samo or Moriyo.",
  headline: ["Manufacturer", "& Supplier of", "Premium Bhagar"],
};

export const contact = {
  phoneDisplay: "+91 97620 65000",
  phoneHref: "tel:+919762065000",
  whatsappNumber: "919762065000",
  email: "1littlemillets@gmail.com",
  gst: "27AABHD8605F1ZJ",
  address: [
    "Magic Millets Pvt. Ltd.",
    "101/1/1, 18 Meter Road,",
    "Behind E-Waste Company, Dhakambe,",
    "Nashik, Maharashtra 422001",
  ],
  mapEmbed:
    "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3746.9852943502183!2d73.80962887591083!3d20.092901581332505!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3bdde9426ad25d8d%3A0x42eb3d85354beac8!2sMagic%20Millets%20Pvt%20Ltd!5e0!3m2!1sen!2sin!4v1685795906118!5m2!1sen!2sin",
  mapLink: "https://www.google.com/maps/search/?api=1&query=Magic+Millets+Pvt+Ltd+Dhakambe+Nashik",
};

export function whatsappLink(text?: string) {
  const base = `https://wa.me/${contact.whatsappNumber}`;
  return text ? `${base}?text=${encodeURIComponent(text)}` : base;
}

export function mailLink(subject: string, body: string) {
  return `mailto:${contact.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

export const nav = [
  { href: "/", label: "Home" },
  { href: "/about-us", label: "About Us" },
  { href: "/why-millets", label: "Why Millets" },
  { href: "/processing-unit", label: "Processing Unit" },
  { href: "/products", label: "Products" },
  { href: "/recipes", label: "Recipes" },
  { href: "/contact-us", label: "Contact Us" },
] as const;

export const about = {
  lead: "Since 1959, we are manufacturers and suppliers of millet also known as Millet, Samo or Moriyo. The Company continuously focuses its efforts to better understand the changing lifestyles of India and anticipate consumer needs in order to provide Taste, Nutrition, Health and Wellness through its product offerings.",
  paragraphs: [
    "The friendly greeting you get when you visit Magic Millets isn’t a gimmick. It’s how we do business, and always have. Sure, we’ve grown, but our aim is still to be like a hometown neighbor—reliable, valued, trustworthy.",
    "Continuous innovation in products & processes is the basis of our success. We have superior understanding of consumer needs and develop products to fulfill them better.",
    "We work together on the principle of mutual trust & transparency in a boundary-less organization. We are intellectually honest in advocating proposals, including recognizing risks.",
    "We are committed to the achievement of business success with integrity. We are honest with consumers, with business partners and with each other.",
  ],
  quote: "Our aim is still to be like a hometown neighbor—reliable, valued, trustworthy.",
  values: [
    {
      title: "A hometown neighbour",
      text: "The friendly greeting you get when you visit Magic Millets isn’t a gimmick. It’s how we do business, and always have.",
    },
    {
      title: "Continuous innovation",
      text: "Continuous innovation in products & processes is the basis of our success.",
    },
    {
      title: "Trust & transparency",
      text: "We work together on the principle of mutual trust & transparency in a boundary-less organization.",
    },
    {
      title: "Integrity",
      text: "We are honest with consumers, with business partners and with each other.",
    },
  ],
};

export const facts = [
  { label: "Business Type", value: "Manufacturer, Exporter, Supplier" },
  { label: "Country of Origin", value: "India" },
  { label: "Cultivation Type", value: "Organic" },
];

export const whyMillets = {
  title: "Why Little Millets?",
  intro:
    "Little Millet are taking their position on the plate and becoming part of the diet of health-conscious people, not by force but by choice. The demand for millets-base products is increasing in the urban areas.",
  uniquenessTitle: "Uniqueness of Little Millet",
  points: [
    {
      title: "Nutri-Cereals",
      text: "Little Millet are the super-food and are the powerhouse of rich nutrients packed with energy. It got its reward and now called as Nutri-Cereals.",
    },
    {
      title: "Gluten-free",
      text: "Millet are gluten-free and the trend of the gluten-free market is increasing at a faster rate.",
    },
    {
      title: "Micro nutrients",
      text: "It contains a good profile of micro nutrients.",
    },
    {
      title: "No trans fat",
      text: "It does not contain trans fat.",
    },
    {
      title: "Fibre & resistant starch",
      text: "It is rich in dietary fiber and resistant starch which works as pre-biotics.",
    },
    {
      title: "Alkaline",
      text: "It is alkaline in nature and contains non-acid forming properties.",
    },
    {
      title: "Balanced amino profile",
      text: "Millet contain a balanced amino profile. The digestibility of millet can be increased by proper processing and malting.",
    },
    {
      title: "Good for farmers",
      text: "Millet are good for the farmers as it is suitable for dry land farming and requires less agricultural inputs and can sustain drought.",
    },
    {
      title: "Good for the planet",
      text: "It is good for the planet as it is climate-resilient crops.",
    },
  ],
};

export type Bhagar = {
  slug: string;
  name: string;
  image: string;
  /** The pack's own colour, used as a pale tint behind it. */
  tint: string;
  ink: string;
};

export const bhagar: Bhagar[] = [
  { slug: "saras", name: "Saras Bhagar", image: "products-500g-3.jpg", tint: "#F1E7D0", ink: "#6B4A1E" },
  { slug: "murphy", name: "Murphy Bhagar", image: "products-500g-4.jpg", tint: "#D8EEF8", ink: "#1E5A7A" },
  { slug: "vip", name: "VIP Bhagar", image: "products-500g-5.jpg", tint: "#E4E4E0", ink: "#2A2D30" },
  { slug: "shree-astha", name: "Shree Astha Bhagar", image: "products-500g-1.jpg", tint: "#FBEFB0", ink: "#6A5408" },
  {
    slug: "namo-shraddha",
    name: "Namo Shraddha Bhagar",
    image: "products-500g-2.jpg",
    tint: "#DCEFD6",
    ink: "#2C6A30",
  },
];

export const packSizes = "Available in 500g / 30kg";

export type Seed = {
  slug: "little" | "kodo" | "foxtail" | "barnyard";
  name: string;
  image: string;
};

export const seeds: Seed[] = [
  { slug: "little", name: "Little Millet Seeds", image: "products-500g-6-big.jpg" },
  { slug: "kodo", name: "Kodo Millet Seeds", image: "products-500g-8-big.jpg" },
  { slug: "foxtail", name: "Foxtail Millet Seeds", image: "products-500g-7-big.jpg" },
  { slug: "barnyard", name: "Barnyard Millet Seeds", image: "products-500g-9-big.jpg" },
];

export const productsIntro =
  "We offer premium quality Bhagar in a wide range of packagings. All the variants are specially made according to the requirements of the consumers.";

export const allProductNames = [...bhagar.map((b) => b.name), ...seeds.map((s) => s.name)];

export function enquiryHref(product: string) {
  return `/enquiry?for=${encodeURIComponent(product)}`;
}

export type FactoryPhoto = { file: string; caption: string; stage: string };

// Captions are the ones printed on the live site's photos, in their order.
export const processing: FactoryPhoto[] = [
  { file: "factory-1.jpg", caption: "Heavy Stock Capacity", stage: "Storage" },
  { file: "factory-2.jpg", caption: "Primary Cleaning of Millets", stage: "Cleaning" },
  { file: "factory-3.jpg", caption: "Dust Free Environment", stage: "Cleaning" },
  { file: "factory-4.jpg", caption: "Touch Free Processing", stage: "Processing" },
  { file: "factory-5.jpg", caption: "The Most Advanced Storage System", stage: "Storage" },
  { file: "factory-6.jpg", caption: "The Most Advanced Storage System", stage: "Storage" },
  { file: "factory-7.jpg", caption: "Finely Graded Millets", stage: "Grading" },
  { file: "factory-8.jpg", caption: "Sortex Cleaned Millets", stage: "Sorting" },
  { file: "factory-9.jpg", caption: "Insect free Environment", stage: "Hygiene" },
  { file: "factory-10.jpg", caption: "Blissful Location", stage: "Location" },
  { file: "factory-11.jpg", caption: "Export Ready Products", stage: "Packing" },
];

// The live Recipes page was still "under construction". These three are
// traditional Maharashtrian ways to cook bhagar, written for this site;
// the brand should review them before launch.
export type Recipe = {
  slug: string;
  name: string;
  note: string;
  serves: string;
  time: string;
  fasting: boolean;
  image?: string;
  ingredients: string[];
  method: string[];
};

export const recipes: Recipe[] = [
  {
    slug: "upvasachi-bhagar",
    name: "Upvasachi Bhagar",
    note: "The classic fasting-day bhagar of Maharashtra: nutty, soft and ready in under half an hour.",
    serves: "Serves 2",
    time: "25 min",
    fasting: true,
    image: "about-little-millets.jpg",
    ingredients: [
      "1 cup bhagar",
      "2 tbsp ghee",
      "1 tsp cumin seeds",
      "2 green chillies, chopped",
      "¼ cup roasted peanuts, coarsely ground",
      "3 cups hot water",
      "Rock salt (sendha namak) to taste",
      "A squeeze of lemon",
    ],
    method: [
      "Rinse the bhagar two or three times and drain it well.",
      "Heat the ghee, let the cumin seeds crackle, then add the green chillies.",
      "Add the drained bhagar and roast it on low heat for 3–4 minutes, until it smells nutty.",
      "Pour in the hot water, add the salt and ground peanuts, and stir once.",
      "Cover and cook on low heat for 10–12 minutes, until the water is absorbed and the grains are soft.",
      "Rest for 5 minutes with the lid on, fluff with a fork, add lemon and serve hot with peanut amti or curd.",
    ],
  },
  {
    slug: "bhagar-kheer",
    name: "Bhagar Kheer",
    note: "Slow-simmered milk, cardamom and saffron, with bhagar in place of rice.",
    serves: "Serves 4",
    time: "35 min",
    fasting: true,
    ingredients: [
      "¼ cup bhagar",
      "1 litre full-cream milk",
      "⅓ cup sugar or grated jaggery",
      "1 tbsp ghee",
      "½ tsp cardamom powder",
      "A few strands of saffron",
      "2 tbsp chopped almonds and cashews",
    ],
    method: [
      "Rinse and drain the bhagar, then roast it in the ghee for 2–3 minutes.",
      "Bring the milk to a boil, add the bhagar and simmer for 20–25 minutes, stirring often, until the grains are soft and the milk thickens.",
      "Stir in the sugar, cardamom and saffron and cook for 3 more minutes. If you use jaggery, take the pan off the heat and let it cool a little first, so the milk does not split.",
      "Top with the nuts and serve warm or chilled.",
    ],
  },
  {
    slug: "tomato-paneer-bhagar",
    name: "Tomato & Paneer Bhagar Bowl",
    note: "The bowl on our packs: fluffy bhagar tossed with seared paneer, tomatoes and basil.",
    serves: "Serves 2",
    time: "25 min",
    fasting: false,
    image: "bhagar-plate.png",
    ingredients: [
      "1 cup bhagar",
      "2½ cups water",
      "1 tbsp ghee or oil",
      "½ cup paneer cubes",
      "8 cherry tomatoes, halved",
      "½ tsp cumin seeds",
      "A handful of basil or coriander leaves",
      "Salt, black pepper and lemon juice to taste",
    ],
    method: [
      "Rinse the bhagar and cook it with the water and a pinch of salt, covered, on low heat for 12 minutes. Rest, then fluff.",
      "Sear the paneer in the ghee until golden at the edges, add the cumin, then the tomatoes for a minute or two, just to soften.",
      "Toss the bhagar through, season with salt, pepper and lemon, and finish with torn basil.",
    ],
  },
];
