import { AuthManager } from "../auth/authManager.js";
import { ProfileManager } from "../profile/profileManager.js";
import { LocalStore } from "../storage/localStore.js";

const DESUKKAR_PROFILE_NAME = "desukkar";

const PURE_ANIME_ADDON_IDS = new Set(["org.fayallc.animee.1"]);
const ANIME_COLLECTION_ADDON_IDS = new Set(["aio-metadata"]);
const NON_ANIME_ADDON_IDS = new Set([
  "com.linvo.cinemeta",
  "org.cinemeta",
  "org.debridin.cinema",
  "app.xperience.89b39558-cbf9-48c2-9629-7a2c2534e4c9"
]);

const ANIME_COLLECTION_EXCLUDED_CATALOG_IDS = new Set([
  "search.movie",
  "search.series",
  "calendar-videos"
]);

const ANIME_TEXT_PATTERN =
  /\b(animes?|anilist|kitsu|myanimelist|crunchyroll|hidive|ghibli|isekai|shou?nen|seinen|shou?jo|josei|donghua|mecha|iya?shikei|mahou\s+shoujo|ova|ona)\b/i;

const ANIME_ID_TOKEN_PATTERN =
  /(^|[._-])(animes?|anilist|kitsu|mal|crunchyroll|hidive|ghibli|ova|ona)([._-]|$)/i;

function normalizeText(value) {
  return String(value || "")
    .trim()
    .toLowerCase();
}

function getStoredProfiles() {
  const stored = LocalStore.get("profiles", null);
  return Array.isArray(stored) ? stored : [];
}

function findProfileById(profiles, profileId) {
  const target = String(profileId || "").trim();
  if (!target) {
    return null;
  }
  return (
    profiles.find((profile) => String(profile?.id ?? profile?.profileIndex ?? "").trim() === target) ||
    null
  );
}

export function isDesukkarActiveProfile() {
  const profiles = getStoredProfiles();
  if (!profiles.length) {
    return false;
  }
  const activeProfileId = String(ProfileManager.getActiveProfileId() || "1").trim() || "1";
  const activeProfile = findProfileById(profiles, activeProfileId) || profiles[0] || null;
  const activeName = normalizeText(activeProfile?.name);
  if (activeName === DESUKKAR_PROFILE_NAME) {
    return true;
  }
  if (activeProfile?.usesPrimaryAddons) {
    const primaryProfile = findProfileById(profiles, "1");
    return normalizeText(primaryProfile?.name) === DESUKKAR_PROFILE_NAME;
  }
  return false;
}

export function shouldEnforceAnimeOnlyCatalogs() {
  if (!AuthManager.isAuthenticated) {
    return true;
  }
  return isDesukkarActiveProfile();
}

function extractEntryFields(entry = {}) {
  const addon = entry?.addon && typeof entry.addon === "object" ? entry.addon : null;
  const catalog = entry?.catalog && typeof entry.catalog === "object" ? entry.catalog : null;

  const addonId = normalizeText(entry?.addonId ?? addon?.id);
  const addonBaseUrl = normalizeText(entry?.addonBaseUrl ?? addon?.baseUrl);
  const addonName = normalizeText(
    entry?.addonName ?? addon?.displayName ?? addon?.name
  );
  const catalogId = normalizeText(entry?.catalogId ?? catalog?.id);
  const catalogName = normalizeText(
    entry?.originalCatalogName ?? entry?.catalogName ?? catalog?.name
  );
  const catalogType = normalizeText(entry?.type ?? entry?.apiType ?? catalog?.apiType ?? catalog?.type);

  return {
    addonId,
    addonBaseUrl,
    addonName,
    catalogId,
    catalogName,
    catalogType
  };
}

export function isAnimeCatalogEntry(entry = {}) {
  const {
    addonId,
    addonBaseUrl,
    addonName,
    catalogId,
    catalogName,
    catalogType
  } = extractEntryFields(entry);

  if (!addonId && !addonBaseUrl && !catalogId && !catalogName) {
    return false;
  }

  if (
    PURE_ANIME_ADDON_IDS.has(addonId) ||
    addonBaseUrl.includes("animee.stravo.site")
  ) {
    return true;
  }

  if (
    ANIME_COLLECTION_ADDON_IDS.has(addonId) ||
    addonBaseUrl.includes("aiometadata.fortheweak.cloud/stremio/3e077f5c-3fb8-423f-8cda-d9cbb6ab7c03")
  ) {
    return !ANIME_COLLECTION_EXCLUDED_CATALOG_IDS.has(catalogId);
  }

  if (
    NON_ANIME_ADDON_IDS.has(addonId) ||
    addonId.startsWith("com.linvo.cinemeta.easyposters") ||
    addonBaseUrl.includes("v3-cinemeta.strem.io") ||
    addonBaseUrl.includes("easyratingsdb.com") ||
    addonBaseUrl.includes("cinema.debrid.in") ||
    addonBaseUrl.includes("xperience-app.com/manifest/89b39558-cbf9-48c2-9629-7a2c2534e4c9")
  ) {
    return false;
  }

  if (catalogType === "anime") {
    return !ANIME_COLLECTION_EXCLUDED_CATALOG_IDS.has(catalogId);
  }

  if (
    ANIME_ID_TOKEN_PATTERN.test(catalogId) ||
    ANIME_TEXT_PATTERN.test(catalogName) ||
    ANIME_TEXT_PATTERN.test(addonName) ||
    ANIME_ID_TOKEN_PATTERN.test(addonId)
  ) {
    return true;
  }

  return false;
}

export function isAnimeHomeRow(row = {}) {
  if (!row || typeof row !== "object") {
    return false;
  }
  if (row.rowKind === "collection" || row.isCollection || row.type === "collection") {
    return isAnimeCollectionRow(row);
  }
  return isAnimeCatalogEntry(row);
}

function isAnimeItem(item = {}) {
  const id = normalizeText(item?.id);
  const type = normalizeText(item?.apiType || item?.type);
  if (
    type === "anime" ||
    id.startsWith("kitsu:") ||
    id.startsWith("mal:") ||
    id.startsWith("anilist:") ||
    id.startsWith("anidb:")
  ) {
    return true;
  }
  const genres = Array.isArray(item?.genres) ? item.genres.map(normalizeText) : [];
  return genres.includes("anime");
}

export function isAnimeCollection(collection = {}) {
  if (!collection || typeof collection !== "object") {
    return false;
  }
  const title = normalizeText(collection.title);
  const description = normalizeText(collection.description);
  if (ANIME_TEXT_PATTERN.test(title) || ANIME_TEXT_PATTERN.test(description)) {
    return true;
  }
  const folders = Array.isArray(collection.folders) ? collection.folders : [];
  for (const folder of folders) {
    if (ANIME_TEXT_PATTERN.test(normalizeText(folder?.title))) {
      return true;
    }
    const sources = Array.isArray(folder?.sources) ? folder.sources : [];
    if (
      sources.some((source) =>
        isAnimeCatalogEntry({
          addonId: source?.addonId,
          addonBaseUrl: source?.addonBaseUrl,
          catalogId: source?.catalogId,
          catalogName: source?.title,
          type: source?.type
        })
      )
    ) {
      return true;
    }
    const items = Array.isArray(folder?.items) ? folder.items : [];
    if (items.length && items.every(isAnimeItem)) {
      return true;
    }
  }
  return false;
}

function isAnimeCollectionRow(row = {}) {
  const title = normalizeText(row?.catalogName || row?.title);
  if (ANIME_TEXT_PATTERN.test(title)) {
    return true;
  }
  const items = Array.isArray(row?.result?.data?.items) ? row.result.data.items : [];
  if (items.length && items.every(isAnimeItem)) {
    return true;
  }
  return false;
}
