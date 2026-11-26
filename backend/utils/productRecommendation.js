const STOP_WORDS = new Set([
  "ban",
  "cho",
  "co",
  "cua",
  "gi",
  "gia",
  "giup",
  "hay",
  "la",
  "loai",
  "mua",
  "minh",
  "mot",
  "nao",
  "nhe",
  "phu",
  "pham",
  "san",
  "tim",
  "toi",
  "va",
  "voi",
  "duoi",
  "tren",
  "khong",
  "qua",
  "trieu",
  "nghin",
  "ngan",
  "dong",
  "vnd",
  "tam",
  "sach",
  "tot",
  "nhat",
]);

const normalizeText = (value) =>
  String(value || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/đ/g, "d");

const extractMaxPrice = (query) => {
  const normalizedQuery = normalizeText(query);
  const match = normalizedQuery.match(
    /(?:duoi|toi da|khong qua|tam gia|ngan sach|under)\s*(\d{1,3}(?:[.,]\d{3})+|\d+(?:[.,]\d+)?)\s*(trieu|tr|m|nghin|ngan|k)?\b/
  );
  if (!match) return null;

  const numberText = match[1];
  const amount = Number(
    /[.,]\d{3}(?:[.,]\d{3})*$/.test(numberText)
      ? numberText.replace(/[.,]/g, "")
      : numberText.replace(",", ".")
  );
  if (!Number.isFinite(amount) || amount <= 0) return null;

  const unit = match[2];
  if (["trieu", "tr", "m"].includes(unit)) return amount * 1000000;
  if (["nghin", "ngan", "k"].includes(unit)) return amount * 1000;
  return amount >= 100000 ? amount : null;
};

const eventIsActive = (event, now) => {
  const startsAt = new Date(event.start_Date).getTime();
  const endsAt = new Date(event.Finish_Date).getTime();
  return (
    event.status === "Active" &&
    event.eventStatus === "Running" &&
    Number(event.stock) > 0 &&
    startsAt <= now &&
    endsAt >= now
  );
};

const toCandidate = (product, event) => {
  const basePrice = Number(product.discountPrice || product.originalPrice);
  const originalPrice = Number(product.originalPrice || basePrice);
  const currentPrice = event
    ? Number(event.discountPrice)
    : basePrice;
  const name =
    event?.customName ||
    (event?.addPrefixToName
      ? `[${event.eventName}] ${product.name}`
      : product.name);

  return {
    productId: String(product._id),
    name,
    category: String(product.category || ""),
    brand: String(product.brand || ""),
    tags: String(product.tags || ""),
    description: String(product.description || "").slice(0, 300),
    highlights: String(product.highlights || "").slice(0, 240),
    specifications: JSON.stringify(product.specifications || {}).slice(0, 400),
    attributes: JSON.stringify(product.attributes || []).slice(0, 400),
    currentPrice,
    originalPrice,
    stock: event ? Number(event.stock) : Number(product.stock),
    ratings: Number(product.ratings) || 0,
    soldOut: Number(product.sold_out) || 0,
    image: event?.bannerImages?.[0] || product.images?.[0] || "",
    eventName: event?.eventName || "",
  };
};

const scoreCandidate = (candidate, query) => {
  const terms = normalizeText(query)
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .split(/\s+/)
    .filter((term) => term.length > 1 && !STOP_WORDS.has(term));
  const primary = normalizeText(
    `${candidate.name} ${candidate.category} ${candidate.brand} ${candidate.tags}`
  );
  const details = normalizeText(
    `${candidate.description} ${candidate.highlights} ${candidate.specifications} ${candidate.attributes}`
  );

  return terms.reduce((score, term) => {
    if (primary.includes(term)) return score + 4;
    if (details.includes(term)) return score + 1;
    return score;
  }, 0);
};

const rankProductCandidates = (
  products,
  events,
  query,
  { now = Date.now(), limit = 36 } = {}
) => {
  const eventsByProductId = new Map();
  events.forEach((event) => {
    const productId = String(event.productId);
    if (!eventsByProductId.has(productId) && eventIsActive(event, now)) {
      eventsByProductId.set(productId, event);
    }
  });

  const maxPrice = extractMaxPrice(query);
  return products
    .map((product) =>
      toCandidate(product, eventsByProductId.get(String(product._id)))
    )
    .filter(
      (candidate) =>
        candidate.stock > 0 &&
        Number.isFinite(candidate.currentPrice) &&
        candidate.currentPrice > 0 &&
        (maxPrice === null || candidate.currentPrice <= maxPrice)
    )
    .map((candidate) => ({
      candidate,
      relevance: scoreCandidate(candidate, query),
    }))
    .sort(
      (a, b) =>
        b.relevance - a.relevance ||
        b.candidate.soldOut - a.candidate.soldOut ||
        b.candidate.ratings - a.candidate.ratings
    )
    .slice(0, limit)
    .map(({ candidate }) => candidate);
};

const validateRecommendations = (recommendations, candidates) => {
  const candidatesById = new Map(
    candidates.map((candidate) => [candidate.productId, candidate])
  );
  const seen = new Set();
  return recommendations.slice(0, 5).flatMap((recommendation) => {
    if (
      !recommendation ||
      typeof recommendation.productId !== "string" ||
      typeof recommendation.reason !== "string"
    ) {
      return [];
    }
    const candidate = candidatesById.get(recommendation.productId);
    if (!candidate || seen.has(candidate.productId)) return [];
    seen.add(candidate.productId);
    return [
      {
        ...candidate,
        reason: recommendation.reason.trim().slice(0, 300),
      },
    ];
  });
};

module.exports = {
  extractMaxPrice,
  rankProductCandidates,
  validateRecommendations,
};
