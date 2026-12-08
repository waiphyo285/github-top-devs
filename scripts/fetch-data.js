/* eslint-disable @typescript-eslint/no-require-imports */
const fs = require("fs");
const path = require("path");

const CONFIG_URL =
  "https://raw.githubusercontent.com/gayanvoice/top-github-users/main/config.json";
const CACHE_BASE_URL =
  "https://raw.githubusercontent.com/gayanvoice/top-github-users/main/cache";

const CONTRIBUTION_WEIGHT = 0.7;
const FOLLOWER_WEIGHT = 0.3;

const dataDir = path.join(__dirname, "..", "data");
const countriesDataDir = path.join(dataDir, "countries");

// Ensure directories exist
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}
if (!fs.existsSync(countriesDataDir)) {
  fs.mkdirSync(countriesDataDir, { recursive: true });
}

function safeWriteJson(filePath, data, pretty = false) {
  const newContent =
    (pretty ? JSON.stringify(data, null, 2) : JSON.stringify(data)) + "\n";
  if (fs.existsSync(filePath)) {
    const existingContent = fs.readFileSync(filePath, "utf8");
    if (existingContent === newContent) {
      return false;
    }
  }
  fs.writeFileSync(filePath, newContent, "utf8");
  return true;
}

function normalizeLog100(value, maxValue) {
  if (value <= 0 || maxValue <= 0) {
    return 0;
  }
  return (Math.log1p(value) / Math.log1p(maxValue)) * 100;
}

function round1(value) {
  return Math.round(value * 10) / 10;
}

function compareByScore(a, b) {
  if (b.score !== a.score) return b.score - a.score;
  if ((b.publicContributions || 0) !== (a.publicContributions || 0)) {
    return (b.publicContributions || 0) - (a.publicContributions || 0);
  }
  return (b.followers || 0) - (a.followers || 0);
}

function scoreAndRankDevelopers(allDevelopers, countryDevsMap) {
  let maxPublicContributions = 0;
  let maxFollowers = 0;

  for (const dev of allDevelopers) {
    const pub = dev.publicContributions || 0;
    const fol = dev.followers || 0;
    if (pub > maxPublicContributions) maxPublicContributions = pub;
    if (fol > maxFollowers) maxFollowers = fol;
  }

  for (const dev of allDevelopers) {
    const rawC = normalizeLog100(
      dev.publicContributions || 0,
      maxPublicContributions,
    );
    const rawF = normalizeLog100(dev.followers || 0, maxFollowers);
    dev.contributionScore = round1(rawC);
    dev.followerScore = round1(rawF);
    dev.score = round1(CONTRIBUTION_WEIGHT * rawC + FOLLOWER_WEIGHT * rawF);
  }

  // Assign global rank across the entire developer population by 70/30 score
  allDevelopers.sort(compareByScore);
  allDevelopers.forEach((dev, idx) => {
    dev.globalRank = idx + 1;
  });

  // Derive regional country ranks using the exact same global scores
  for (const countryDevs of countryDevsMap.values()) {
    countryDevs.sort(compareByScore);
    countryDevs.forEach((dev, idx) => {
      dev.countryRank = idx + 1;
    });
  }
}

function loadFromLocalCache() {
  const countriesMetaPath = path.join(dataDir, "countries.json");
  if (!fs.existsSync(countriesMetaPath)) {
    throw new Error("Local cache missing data/countries.json; run with --force.");
  }

  const countriesMetadata = JSON.parse(fs.readFileSync(countriesMetaPath, "utf8"));
  const countryDevsMap = new Map();
  const allDevelopers = [];

  for (const meta of countriesMetadata) {
    const countryFileName =
      meta.country.toLowerCase().replace(/ /g, "_") + ".json";
    const filePath = path.join(countriesDataDir, countryFileName);
    if (!fs.existsSync(filePath)) continue;

    const devList = JSON.parse(fs.readFileSync(filePath, "utf8"));
    if (!Array.isArray(devList)) continue;

    countryDevsMap.set(countryFileName, devList);
    allDevelopers.push(...devList);
  }

  return { countriesMetadata, countryDevsMap, allDevelopers };
}

async function fetchFromRemote() {
  const configRes = await fetch(CONFIG_URL);
  if (!configRes.ok) {
    throw new Error(`Failed to fetch config: ${configRes.statusText}`);
  }
  const config = await configRes.json();
  const locations = config.locations || [];

  const countriesMetadata = [];
  const countryDevsMap = new Map();
  const allDevelopers = [];

  for (const loc of locations) {
    const countryKey = loc.country; // e.g. "united states" or "japan"
    const countryFileName =
      countryKey.toLowerCase().replace(/ /g, "_") + ".json";
    const countryUrl = `${CACHE_BASE_URL}/${countryFileName}`;

    try {
      const countryRes = await fetch(countryUrl);
      if (!countryRes.ok) {
        continue;
      }

      const devList = await countryRes.json();
      if (!Array.isArray(devList)) {
        continue;
      }

      const processedCountryDevs = devList.map((dev) => ({
        login: dev.login,
        name: dev.name === "undefined value" ? "" : dev.name,
        avatarUrl: dev.avatarUrl,
        location: dev.location === "undefined value" ? "" : dev.location,
        company: dev.company === "undefined value" ? "" : dev.company,
        followers: dev.followers || 0,
        publicContributions: dev.publicContributions || 0,
        privateContributions: dev.privateContributions || 0,
        country: countryKey,
        countryName: loc.geoName,
        countryRank: 0,
        globalRank: 0,
        contributionScore: 0,
        followerScore: 0,
        score: 0,
      }));

      countryDevsMap.set(countryFileName, processedCountryDevs);

      countriesMetadata.push({
        country: countryKey,
        geoName: loc.geoName,
        flagUrl: loc.imageUrl,
        developerCount: devList.length,
      });

      allDevelopers.push(...processedCountryDevs);
    } catch (err) {
      console.error(`❌ Error loading country ${loc.geoName}:`, err.message);
    }
  }

  return { countriesMetadata, countryDevsMap, allDevelopers };
}

async function run() {
  try {
    const force = process.argv.includes("--force");
    const recompute = process.argv.includes("--recompute");

    if (fs.existsSync(path.join(dataDir, "all.json")) && !force && !recompute) {
      console.log("⚡ Using cached data. Pass --force to refetch or --recompute to rescore.");
      return;
    }

    const { countriesMetadata, countryDevsMap, allDevelopers } = recompute
      ? loadFromLocalCache()
      : await fetchFromRemote();

    scoreAndRankDevelopers(allDevelopers, countryDevsMap);

    let updatedCountryCount = 0;
    for (const [countryFileName, processedCountryDevs] of countryDevsMap.entries()) {
      const countryFilePath = path.join(countriesDataDir, countryFileName);
      const written = safeWriteJson(countryFilePath, processedCountryDevs);
      if (written) {
        updatedCountryCount++;
      }
    }

    console.log(
      `✅ ${recompute ? "Recomputed" : "Synced"} ${countriesMetadata.length} countries (${allDevelopers.length} developers). Updated files: ${updatedCountryCount}`,
    );

    safeWriteJson(path.join(dataDir, "all.json"), allDevelopers);

    // Lightweight top 1,000 developers for default global leaderboard
    const topGlobalDevelopers = allDevelopers.slice(0, 1000);
    safeWriteJson(path.join(dataDir, "top-global.json"), topGlobalDevelopers);

    // Username -> country map for fast developer profile lookups
    const usernameMap = {};
    for (const dev of allDevelopers) {
      usernameMap[dev.login.toLowerCase()] = dev.country;
    }
    safeWriteJson(path.join(dataDir, "username-map.json"), usernameMap);

    safeWriteJson(path.join(dataDir, "countries.json"), countriesMetadata);

    const totalDevelopers = allDevelopers.length;
    const totalCountries = countriesMetadata.length;
    const totalFollowers = allDevelopers.reduce(
      (sum, dev) => sum + (dev.followers || 0),
      0,
    );
    const totalContributions = allDevelopers.reduce(
      (sum, dev) =>
        sum + (dev.publicContributions || 0) + (dev.privateContributions || 0),
      0,
    );

    const topCountries = [...countriesMetadata]
      .sort((a, b) => b.developerCount - a.developerCount)
      .slice(0, 8);

    const topDevelopers = allDevelopers.slice(0, 10);

    let lastUpdated = new Date().toISOString();
    const statsPath = path.join(dataDir, "stats.json");
    if (fs.existsSync(statsPath)) {
      try {
        const existingStats = JSON.parse(fs.readFileSync(statsPath, "utf8"));
        const newStatsPreview = JSON.stringify({
          totalDevelopers,
          totalCountries,
          totalFollowers,
          totalContributions,
          topCountries,
          topDevelopers,
        });
        const existingStatsPreview = JSON.stringify({
          totalDevelopers: existingStats.totalDevelopers,
          totalCountries: existingStats.totalCountries,
          totalFollowers: existingStats.totalFollowers,
          totalContributions: existingStats.totalContributions,
          topCountries: existingStats.topCountries,
          topDevelopers: existingStats.topDevelopers,
        });
        if (newStatsPreview === existingStatsPreview && existingStats.lastUpdated) {
          lastUpdated = existingStats.lastUpdated;
        }
      } catch {
        // use new timestamp
      }
    }

    const stats = {
      totalDevelopers,
      totalCountries,
      totalFollowers,
      totalContributions,
      topCountries,
      topDevelopers,
      lastUpdated,
    };

    safeWriteJson(statsPath, stats);
  } catch (err) {
    console.error("Fetch script error:", err);
    process.exit(1);
  }
}

run();
