import { AuthManager } from "../auth/authManager.js";
import { LocalStore } from "../storage/localStore.js";

const SIGNED_OUT_SEED_VERSION_KEY = "desukkarSignedOutPresetVersion";
const SIGNED_OUT_SEED_VERSION = 1;

const STOCK_DEFAULT_URLS = ["https://v3-cinemeta.strem.io", "https://opensubtitles-v3.strem.io"];

export const DESUKKAR_DEFAULT_ADDON_URLS = [
  "https://pengu.uk/%7B%22auth_token%22%3A%225zLd1mGxpoj1iuQuWgQSXK91SyQXo3nutw7jGWcTBUk%22%7D",
  "https://v3-cinemeta.strem.io",
  "https://opensubtitles-v3.strem.io",
  "https://xperience-app.com/manifest/49257e8a-f4f0-492f-83f1-c83613ce1c8a/eyJhbGciOiJIUzI1NiJ9.eyJwaWQiOiI0OTI1N2U4YS1mNGYwLTQ5MmYtODNmMS1jODM2MTNjZTFjOGEiLCJraWQiOiI5ZjNjMjBmZS03YmFhLTQyYjUtYWVhOC00MjI1N2EzYjIwZjciLCJzY29wZSI6Im1hbmlmZXN0Iiwic3ViIjoiNjRkZWVhNGEtMzJlOC00N2E3LWI4MGQtZTM5OGQ0NTYwMGI5IiwiaWF0IjowfQ.47EQ3wXj_Qrhxo5UQP8OGCFZhffyXWhfiRNX2CCbgEI",
  "https://acuanime.pages.dev",
  "https://subsense.nepiraw.com",
  "https://easyratingsdb.com/addon/575447ac-525e-4fcf-a2c7-5bdaf7b942ea",
  "https://comet.elfhosted.com",
  "https://cinema.debrid.in",
  "https://aiometadata.fortheweak.cloud/stremio/3e077f5c-3fb8-423f-8cda-d9cbb6ab7c03",
  "https://xperience-app.com/manifest/89b39558-cbf9-48c2-9629-7a2c2534e4c9/eyJhbGciOiJIUzI1NiJ9.eyJwaWQiOiI4OWIzOTU1OC1jYmY5LTQ4YzItOTYyOS03YTJjMjUzNGU0YzkiLCJraWQiOiIyMWQ3OTQ5OS1iMWJmLTQ2NDMtOWFkOS04YWVhNzQ3YmViOGYiLCJzY29wZSI6Im1hbmlmZXN0Iiwic3ViIjoiNjRkZWVhNGEtMzJlOC00N2E3LWI4MGQtZTM5OGQ0NTYwMGI5IiwiaWF0IjowfQ.R_9uwEgsKNOC92PLoVSkMGJEqDkSJ-WyiQ9HV2pYT_4",
  "https://stream.pencarimovie.com/66ff097863dedb7ccd8401d5ffe616f3",
  "https://animee.stravo.site/local",
  "https://aiostreams.elfhosted.com/stremio",
  "https://v2.stravo.site/local",
  "https://hyper.stravo.site/local",
  "https://torrentio.strem.fun",
  "https://animesub.duckdns.org",
  "https://addon.notorrent2.workers.dev",
  "https://opensubtitlesv3-pro.dexter21767.com"
];

export const DESUKKAR_DEFAULT_ADDON_DISPLAY_NAMES = {
  "https://pengu.uk/%7B%22auth_token%22%3A%225zLd1mGxpoj1iuQuWgQSXK91SyQXo3nutw7jGWcTBUk%22%7D":
    "PenguPlay",
  "https://v3-cinemeta.strem.io": "Cinemeta",
  "https://opensubtitles-v3.strem.io": "OpenSubtitles v3",
  "https://xperience-app.com/manifest/49257e8a-f4f0-492f-83f1-c83613ce1c8a/eyJhbGciOiJIUzI1NiJ9.eyJwaWQiOiI0OTI1N2U4YS1mNGYwLTQ5MmYtODNmMS1jODM2MTNjZTFjOGEiLCJraWQiOiI5ZjNjMjBmZS03YmFhLTQyYjUtYWVhOC00MjI1N2EzYjIwZjciLCJzY29wZSI6Im1hbmlmZXN0Iiwic3ViIjoiNjRkZWVhNGEtMzJlOC00N2E3LWI4MGQtZTM5OGQ0NTYwMGI5IiwiaWF0IjowfQ.47EQ3wXj_Qrhxo5UQP8OGCFZhffyXWhfiRNX2CCbgEI":
    "Xperience",
  "https://acuanime.pages.dev": "AcuAnime",
  "https://subsense.nepiraw.com": "SubSense",
  "https://easyratingsdb.com/addon/575447ac-525e-4fcf-a2c7-5bdaf7b942ea":
    "Cinemeta + EasyPosters",
  "https://comet.elfhosted.com": "Comet | ElfHosted",
  "https://cinema.debrid.in": "Absolute Cinema",
  "https://aiometadata.fortheweak.cloud/stremio/3e077f5c-3fb8-423f-8cda-d9cbb6ab7c03":
    "Anime Collection",
  "https://xperience-app.com/manifest/89b39558-cbf9-48c2-9629-7a2c2534e4c9/eyJhbGciOiJIUzI1NiJ9.eyJwaWQiOiI4OWIzOTU1OC1jYmY5LTQ4YzItOTYyOS03YTJjMjUzNGU0YzkiLCJraWQiOiIyMWQ3OTQ5OS1iMWJmLTQ2NDMtOWFkOS04YWVhNzQ3YmViOGYiLCJzY29wZSI6Im1hbmlmZXN0Iiwic3ViIjoiNjRkZWVhNGEtMzJlOC00N2E3LWI4MGQtZTM5OGQ0NTYwMGI5IiwiaWF0IjowfQ.R_9uwEgsKNOC92PLoVSkMGJEqDkSJ-WyiQ9HV2pYT_4":
    "Xperience",
  "https://stream.pencarimovie.com/66ff097863dedb7ccd8401d5ffe616f3": "PencariMovie",
  "https://animee.stravo.site/local": "Animee",
  "https://aiostreams.elfhosted.com/stremio": "AIOStreams | ElfHosted",
  "https://v2.stravo.site/local": "Stravo II",
  "https://hyper.stravo.site/local": "Hyper",
  "https://torrentio.strem.fun": "Torrentio",
  "https://animesub.duckdns.org": "AnimeSub+",
  "https://addon.notorrent2.workers.dev": "NoTorrent",
  "https://opensubtitlesv3-pro.dexter21767.com": "opensubtitles PRO"
};

export const DESUKKAR_DEFAULT_ADDON_ENABLED_STATES = Object.fromEntries(
  DESUKKAR_DEFAULT_ADDON_URLS.map((url) => [url, true])
);

export const DESUKKAR_DEFAULT_HOME_CATALOG_PREFS = {
  order: [
    "app.xperience.49257e8a-f4f0-492f-83f1-c83613ce1c8a_movie_anime_trending_movies",
    "app.xperience.49257e8a-f4f0-492f-83f1-c83613ce1c8a_series_anime_trending_series",
    "app.xperience.49257e8a-f4f0-492f-83f1-c83613ce1c8a_movie_anime_best_movies",
    "app.xperience.49257e8a-f4f0-492f-83f1-c83613ce1c8a_series_anime_best_series",
    "app.xperience.49257e8a-f4f0-492f-83f1-c83613ce1c8a_movie_anime_ghibli",
    "app.xperience.49257e8a-f4f0-492f-83f1-c83613ce1c8a_series_kb_crunchyroll_top50_series",
    "app.xperience.49257e8a-f4f0-492f-83f1-c83613ce1c8a_series_streaming_hidive_series",
    "aio-metadata_anime_anilist.discover.anime.discover_trending_now.fzivav31",
    "aio-metadata_anime_anilist.discover.anime.discover_airing_now.c0riqlg4",
    "aio-metadata_anime_anilist.discover.anime.discover_this_season.aayhact1",
    "aio-metadata_anime_anilist.discover.anime.discover_upcoming.vc320e65",
    "aio-metadata_anime_anilist.discover.anime.discover_popular_series.v9xs64zd",
    "aio-metadata_anime_anilist.discover.anime.discover_popular_movies.2zqxmx5c",
    "aio-metadata_anime_anilist.discover.anime.discover_top_rated_series.jzhxqbu1",
    "aio-metadata_anime_anilist.discover.anime.discover_fan_favorites.fc5i12kc",
    "org.fayallc.animee.1_movie_hot",
    "org.fayallc.animee.1_series_hp_5850936291059287376",
    "org.fayallc.animee.1_series_hp_6278876268960567752",
    "org.fayallc.animee.1_series_hp_5250218312939849328",
    "org.fayallc.animee.1_series_hp_4937299184870376128",
    "org.fayallc.animee.1_series_hp_4339698122499802072",
    "org.fayallc.animee.1_series_hp_623687160960631400",
    "org.fayallc.animee.1_series_hp_2527882111600708304",
    "org.fayallc.animee.1_series_hp_7079625814098461320",
    "org.fayallc.animee.1_series_hp_5392418108810346952",
    "org.fayallc.animee.1_series_hp_8746855015152780704",
    "org.fayallc.animee.1_series_hp_6784983773328428008",
    "org.fayallc.animee.1_series_hp_6650679467377575000",
    "org.fayallc.animee.1_series_hp_216199389973561608"
  ],
  disabled: [
    "org.pencarimovie.addon.server_movie_pm_movies_anime",
    "org.pencarimovie.addon.server_series_pm_series_anime",
    "org.pencarimovie.addon.server_anime_up_0_mal.airing",
    "org.pencarimovie.addon.server_anime_up_0_mal.top_movies",
    "org.pencarimovie.addon.server_anime_up_0_mal.top_series",
    "org.pencarimovie.addon.server_anime_up_0_mal.most_favorites",
    "org.pencarimovie.addon.server_anime_up_0_mal.most_popular",
    "org.pencarimovie.addon.server_anime_up_0_mal.top_anime",
    "org.pencarimovie.addon.server_anime_up_0_mal.season_top",
    "org.pencarimovie.addon.server_anime_up_0_mal.season_top_new",
    "org.pencarimovie.addon.server_series_up_0_mdblist.128038",
    "org.fayallc.animee.1_series_sort_ForYou",
    "org.fayallc.animee.1_series_sort_Hottest",
    "org.fayallc.animee.1_series_sort_Latest",
    "org.fayallc.animee.1_series_sort_Rating",
    "org.fayallc.animee.1_series_country_United-States",
    "org.fayallc.animee.1_series_country_United-Kingdom",
    "org.fayallc.animee.1_series_country_China",
    "org.fayallc.animee.1_series_country_France",
    "org.fayallc.animee.1_series_country_Japan",
    "org.fayallc.animee.1_series_country_Korea",
    "org.fayallc.animee.1_series_country_Other",
    "org.fayallc.animee.1_series_animes_filter",
    "org.fayallc.stravo-ii_series_homepage_62133389738001440",
    "org.fayallc.stravo-ii_series_animes_filter",
    "com.notorrent.addon_series_crunchyroll"
  ],
  customTitles: {}
};

export const DESUKKAR_DEFAULT_LAYOUT_PREFERENCES = {
  hasChosenLayout: false,
  homeLayout: "modern",
  continueWatchingCardStyle: "card",
  heroSectionEnabled: true,
  discoverLocation: "in_search",
  heroCatalogKeys: [],
  posterLabelsEnabled: true,
  catalogAddonNameEnabled: true,
  catalogTypeSuffixEnabled: true,
  modernLandscapePostersEnabled: false,
  catalogCardOrientation: "source",
  modernHeroFullScreenBackdropEnabled: false,
  classicFocusGradientEnabled: false,
  focusedPosterBackdropExpandEnabled: true,
  focusedPosterBackdropExpandDelaySeconds: 3,
  focusedPosterBackdropTrailerEnabled: false,
  focusedPosterBackdropTrailerMuted: true,
  focusedPosterBackdropTrailerPlaybackTarget: "hero_media",
  posterCardWidthDp: 126,
  posterCardCornerRadiusDp: 12,
  fastHorizontalNavigationEnabled: false,
  cardDepthEnabled: false,
  cardDepthEdgeStrength: 28,
  cardDepthSheenStrength: 10,
  cardDepthEdgeCoverage: 0,
  cardDepthPostersEnabled: true,
  cardDepthContinueWatchingEnabled: true,
  cardDepthEpisodeCardsEnabled: true,
  cardDepthCastEnabled: true,
  cardDepthTrailersEnabled: true,
  detailPageTrailerButtonEnabled: true,
  preferExternalMetaAddonDetail: true,
  blurUnwatchedEpisodes: false,
  collapseSidebar: false,
  browserNavigationStyle: "",
  browserNavigationRailCorner: "top-right",
  browserNavigationSidebarSide: "left",
  modernSidebar: false,
  modernSidebarBlur: false,
  hideUnreleasedContent: false,
  hideCalendar: false,
  calendarViewMode: "month",
  showFullReleaseDate: true,
  useEpisodeThumbnailsInCw: true,
  blurContinueWatchingNextUp: false,
  showUnairedNextUp: true,
  nextUpFromFurthestEpisode: true,
  continueWatchingSortMode: "default",
  searchDiscoverEnabled: true
};

export const DESUKKAR_DEFAULT_THEME_SETTINGS = {
  mode: "dark",
  themeName: "WHITE",
  accentColor: "#f5f5f5",
  customAccentColor: "#1e88e5",
  fontFamily: "INTER",
  language: null,
  amoledMode: false,
  amoledSurfacesMode: false,
  settingsUiStyle: "CLASSIC"
};

function isStockAddonList(value) {
  if (Array.isArray(value)) {
    return (
      value.length === STOCK_DEFAULT_URLS.length &&
      STOCK_DEFAULT_URLS.every((url, index) => value[index] === url)
    );
  }
  const primary = value?.profiles?.["1"];
  return (
    Array.isArray(primary) &&
    primary.length === STOCK_DEFAULT_URLS.length &&
    STOCK_DEFAULT_URLS.every((url, index) => primary[index] === url)
  );
}

function writePrimaryScoped(key, value) {
  const existing = LocalStore.get(key, null);
  const envelope =
    existing &&
    typeof existing === "object" &&
    existing.__profileScoped === true &&
    Number(existing.version || 0) === 1 &&
    existing.profiles &&
    typeof existing.profiles === "object"
      ? { ...existing, profiles: { ...existing.profiles } }
      : { __profileScoped: true, version: 1, profiles: {} };
  envelope.profiles["1"] = JSON.parse(JSON.stringify(value));
  LocalStore.set(key, envelope);
}

export function applySignedOutDesukkarDefaults({ forceIfDefaultStock = false } = {}) {
  if (AuthManager.isAuthenticated) {
    return false;
  }

  const storedAddons = LocalStore.get("installedAddonUrls", null);
  const currentSeedVersion = Number(LocalStore.get(SIGNED_OUT_SEED_VERSION_KEY, 0) || 0);
  const shouldSeed =
    storedAddons == null ||
    (forceIfDefaultStock &&
      currentSeedVersion < SIGNED_OUT_SEED_VERSION &&
      isStockAddonList(storedAddons));

  if (!shouldSeed) {
    return false;
  }

  writePrimaryScoped("installedAddonUrls", DESUKKAR_DEFAULT_ADDON_URLS);
  writePrimaryScoped("installedAddonDisplayNames", DESUKKAR_DEFAULT_ADDON_DISPLAY_NAMES);
  writePrimaryScoped("installedAddonEnabledStates", DESUKKAR_DEFAULT_ADDON_ENABLED_STATES);
  writePrimaryScoped("homeCatalogPrefs", DESUKKAR_DEFAULT_HOME_CATALOG_PREFS);
  writePrimaryScoped("layoutPreferences", DESUKKAR_DEFAULT_LAYOUT_PREFERENCES);
  writePrimaryScoped("themeSettings", DESUKKAR_DEFAULT_THEME_SETTINGS);
  LocalStore.set(SIGNED_OUT_SEED_VERSION_KEY, SIGNED_OUT_SEED_VERSION);
  return true;
}
