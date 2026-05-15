import type { AnalysisResult, Palette, Recommendation, Undertone } from "../../types";
import { slugifyColorName } from "../utils/colors";

const palettes: Record<Undertone, Palette> = {
  warm: {
    id: "warm-autumn",
    name: "Soft Mocha Autumn",
    seasonalPalette: "autumn",
    description: "Warm earth tones, soft depth, and polished golden accents.",
    colors: [
      { name: "Cream", hex: "#F6E8D5", role: "neutral" },
      { name: "Camel", hex: "#B98A5A", role: "neutral" },
      { name: "Olive", hex: "#6F7445", role: "primary" },
      { name: "Terracotta", hex: "#C56F4D", role: "accent" },
      { name: "Warm Teal", hex: "#287C78", role: "primary" },
      { name: "Bronze", hex: "#9A6A2F", role: "jewelry" },
      { name: "Peach Rose", hex: "#DE8F7D", role: "makeup" },
      { name: "Cinnamon", hex: "#A24732", role: "lipstick" }
    ],
    cssVariables: {}
  },
  cool: {
    id: "cool-summer",
    name: "Moonlit Berry Summer",
    seasonalPalette: "summer",
    description: "Cool berry, misted blue, and refined silver notes.",
    colors: [
      { name: "Soft White", hex: "#F4F7FB", role: "neutral" },
      { name: "Cool Gray", hex: "#8B95A5", role: "neutral" },
      { name: "Navy", hex: "#243B68", role: "primary" },
      { name: "Berry", hex: "#9B315E", role: "accent" },
      { name: "Lavender", hex: "#A99BE3", role: "accent" },
      { name: "Silver", hex: "#C6CDD7", role: "jewelry" },
      { name: "Rose", hex: "#D97C9E", role: "makeup" },
      { name: "Plum", hex: "#6E2C55", role: "lipstick" }
    ],
    cssVariables: {}
  },
  neutral: {
    id: "neutral-mixed",
    name: "Balanced Studio Neutral",
    seasonalPalette: "neutral-mixed",
    description: "Balanced neutrals with flexible accents and mixed-metal styling.",
    colors: [
      { name: "Ivory", hex: "#F1E9DA", role: "neutral" },
      { name: "Mushroom", hex: "#A79B90", role: "neutral" },
      { name: "Slate", hex: "#52606D", role: "primary" },
      { name: "Dusty Rose", hex: "#BD7C8A", role: "accent" },
      { name: "Soft Jade", hex: "#6E9B87", role: "accent" },
      { name: "Mixed Metal", hex: "#B9A779", role: "jewelry" },
      { name: "Neutral Mauve", hex: "#B77482", role: "makeup" },
      { name: "Rosewood", hex: "#934C55", role: "lipstick" }
    ],
    cssVariables: {}
  },
  olive: {
    id: "olive-autumn",
    name: "Olive Satin Atelier",
    seasonalPalette: "autumn",
    description: "Olive-friendly depth with refined greens, cream, and warm metal.",
    colors: [
      { name: "Oat", hex: "#E8DDC9", role: "neutral" },
      { name: "Moss", hex: "#5C6542", role: "primary" },
      { name: "Deep Teal", hex: "#1E6B68", role: "primary" },
      { name: "Aubergine", hex: "#5A344A", role: "accent" },
      { name: "Burnt Coral", hex: "#C96450", role: "accent" },
      { name: "Antique Gold", hex: "#B08D46", role: "jewelry" },
      { name: "Apricot", hex: "#D89073", role: "makeup" },
      { name: "Brick Rose", hex: "#9C493F", role: "lipstick" }
    ],
    cssVariables: {}
  },
  unknown: {
    id: "soft-general",
    name: "Soft Light Studio",
    seasonalPalette: "unknown",
    description: "Cautious, flexible colors that are easy to style while confidence is low.",
    colors: [
      { name: "Soft White", hex: "#F4EFE8", role: "neutral" },
      { name: "Taupe", hex: "#9C8F85", role: "neutral" },
      { name: "Denim", hex: "#496A8F", role: "primary" },
      { name: "Rose", hex: "#C57B8A", role: "accent" },
      { name: "Sage", hex: "#879878", role: "accent" },
      { name: "Soft Gold", hex: "#B99B63", role: "jewelry" },
      { name: "Sheer Peach", hex: "#E2A08D", role: "makeup" },
      { name: "Muted Berry", hex: "#8C4A62", role: "lipstick" }
    ],
    cssVariables: {}
  }
};

function withVariables(palette: Palette): Palette {
  return {
    ...palette,
    cssVariables: Object.fromEntries(palette.colors.map((color) => [`--palette-${slugifyColorName(color.name)}`, color.hex]))
  };
}

export function buildRecommendation(analysis: AnalysisResult): Recommendation {
  const undertone = analysis.confidence.label === "low" ? "unknown" : analysis.undertoneResult.undertone;
  const palette = withVariables(palettes[undertone]);
  const cautious = analysis.confidence.label === "low" ? "These suggestions are intentionally flexible because the photo confidence is low. " : "";

  const guidance: Record<Undertone, Omit<Recommendation, "palette" | "explanation" | "occasions">> = {
    warm: {
      clothing: ["Terracotta tops", "Olive tailoring", "Cream knitwear", "Warm teal dresses"],
      neutrals: ["Cream", "camel", "espresso", "warm taupe"],
      accents: ["Coral", "rust", "marigold", "deep teal"],
      makeup: ["Peach blush", "warm brown shadow", "golden champagne highlight"],
      lipstick: ["Cinnamon", "coral rose", "burnt peach"],
      foundation: "Look for warm or golden undertone families as a starting point, not an exact shade match.",
      jewelry: ["Gold", "bronze", "rose gold"],
      hair: ["Chocolate brown", "caramel", "soft copper"],
      carefulColors: ["Icy pastels", "blue-gray near the face", "stark optic white"]
    },
    cool: {
      clothing: ["Navy layers", "berry blouses", "lavender accents", "emerald evening pieces"],
      neutrals: ["Cool gray", "navy", "soft white", "charcoal"],
      accents: ["Berry", "plum", "lavender", "emerald"],
      makeup: ["Rose blush", "taupe shadow", "pearl highlight"],
      lipstick: ["Berry", "plum", "cool rose"],
      foundation: "Cool or rosy undertone families may be useful starting points, depending on the product line.",
      jewelry: ["Silver", "platinum", "white gold"],
      hair: ["Ash brown", "espresso", "cool black"],
      carefulColors: ["Orange coral", "yellow beige", "mustard near the face"]
    },
    neutral: {
      clothing: ["Slate jackets", "dusty rose shirts", "mushroom trousers", "soft jade accents"],
      neutrals: ["Ivory", "mushroom", "slate", "balanced beige"],
      accents: ["Dusty rose", "jade", "muted berry", "soft teal"],
      makeup: ["Neutral mauve blush", "soft brown shadow", "champagne highlight"],
      lipstick: ["Rosewood", "mauve rose", "soft berry"],
      foundation: "Neutral undertone families may be a good first comparison point.",
      jewelry: ["Mixed metals", "soft gold", "brushed silver"],
      hair: ["Soft brunette", "balanced dark blonde", "espresso"],
      carefulColors: ["Very neon shades", "extreme warm/cool colors without a balancing neutral"]
    },
    olive: {
      clothing: ["Moss jackets", "deep teal dresses", "oat shirts", "aubergine accents"],
      neutrals: ["Oat", "mushroom", "khaki", "soft black"],
      accents: ["Burnt coral", "deep teal", "aubergine", "moss"],
      makeup: ["Apricot blush", "olive-brown shadow", "soft bronze"],
      lipstick: ["Brick rose", "warm berry", "muted coral"],
      foundation: "Olive or neutral-warm undertone families can be useful starting points where brands offer them.",
      jewelry: ["Antique gold", "bronze", "brushed brass"],
      hair: ["Deep brunette", "soft black", "caramel brunette"],
      carefulColors: ["Chalky pastels", "flat beige", "cool gray without contrast"]
    },
    unknown: {
      clothing: ["Denim shirts", "taupe layers", "soft white basics", "sage accessories"],
      neutrals: ["Soft white", "taupe", "denim", "mushroom"],
      accents: ["Rose", "sage", "muted berry", "soft teal"],
      makeup: ["Sheer peach or rose blush", "soft brown shadow", "subtle highlight"],
      lipstick: ["Muted berry", "rosewood", "soft peach"],
      foundation: "Use this result only as general inspiration; compare undertone families in neutral light.",
      jewelry: ["Soft gold", "brushed silver", "mixed metals"],
      hair: ["Natural brunette", "soft black", "balanced dark blonde"],
      carefulColors: ["Very bright neon shades", "very stark white", "colors that overwhelm your outfit balance"]
    }
  };

  return {
    palette,
    ...guidance[undertone],
    occasions: [
      { name: "Office", colors: [palette.colors[1].hex, palette.colors[2].hex, palette.colors[0].hex], note: "Keep the strongest shade as a jacket, scarf, or lip accent." },
      { name: "Casual", colors: [palette.colors[0].hex, palette.colors[3].hex, palette.colors[4].hex], note: "Pair one accent with relaxed denim or soft neutrals." },
      { name: "Evening", colors: [palette.colors[2].hex, palette.colors[5].hex, palette.colors[7].hex], note: "Use metal and lip color for a polished finish." }
    ],
    explanation: `${cautious}${palette.description} This palette is based on estimated visible color balance in the uploaded photo and should be treated as a styling starting point.`
  };
}
