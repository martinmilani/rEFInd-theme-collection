// Refreshes src/data/popularity.json from GA4 with, for each theme page, how
// many users visited it and how many copied an install command there.
// Runs before every build. Without credentials, or if GA fails, it keeps the
// committed snapshot and exits 0 so the build never breaks.
//
// Env: GA_PROPERTY_ID, GA_SERVICE_ACCOUNT_KEY (service-account JSON)
import { writeFile } from "node:fs/promises";

const OUTPUT = new URL("../src/data/popularity.json", import.meta.url);
const DAYS = 90;

// `/themes/Owner--Repo/` → `owner--repo` (matches themeSlug in
// src/utils/themeSlug.ts); undefined for any other path
function slugOf(path) {
  return path.match(/^\/themes\/([^/?#]+)\/?$/)?.[1].toLowerCase();
}

// Users per theme page who sent `eventName`
async function usersByTheme(client, property, eventName) {
  const [response] = await client.runReport({
    property,
    dateRanges: [{ startDate: `${DAYS}daysAgo`, endDate: "yesterday" }],
    dimensions: [{ name: "pagePath" }],
    metrics: [{ name: "activeUsers" }],
    dimensionFilter: {
      andGroup: {
        expressions: [
          {
            filter: {
              fieldName: "eventName",
              stringFilter: { matchType: "EXACT", value: eventName }
            }
          },
          {
            filter: {
              fieldName: "pagePath",
              stringFilter: { matchType: "BEGINS_WITH", value: "/themes/" }
            }
          }
        ]
      }
    },
    limit: 1000
  });

  const users = {};
  for (const row of response.rows ?? []) {
    const slug = slugOf(row.dimensionValues[0].value);
    if (!slug) continue;
    users[slug] = (users[slug] ?? 0) + Number(row.metricValues[0].value);
  }
  return users;
}

async function main() {
  const { GA_PROPERTY_ID, GA_SERVICE_ACCOUNT_KEY } = process.env;
  if (!GA_PROPERTY_ID || !GA_SERVICE_ACCOUNT_KEY) {
    console.warn(
      "[popularity] GA_PROPERTY_ID / GA_SERVICE_ACCOUNT_KEY not set; keeping committed snapshot"
    );
    return;
  }

  const { BetaAnalyticsDataClient } = await import("@google-analytics/data");
  const client = new BetaAnalyticsDataClient({
    credentials: JSON.parse(GA_SERVICE_ACCOUNT_KEY)
  });

  const property = `properties/${GA_PROPERTY_ID}`;
  const visitors = await usersByTheme(client, property, "page_view");
  const copiers = await usersByTheme(client, property, "copy_install_command");

  if (Object.keys(visitors).length === 0) {
    console.warn(
      "[popularity] GA returned no theme visits; keeping committed snapshot"
    );
    return;
  }

  const themes = {};
  for (const slug of Object.keys(visitors).sort()) {
    themes[slug] = { visitors: visitors[slug], copiers: copiers[slug] ?? 0 };
  }

  const data = { generatedAt: new Date().toISOString(), days: DAYS, themes };
  await writeFile(OUTPUT, JSON.stringify(data, null, 2) + "\n");
  console.log(
    `[popularity] wrote ${Object.keys(themes).length} themes from the last ${DAYS} days`
  );
}

main().catch((error) => {
  console.warn(
    `[popularity] GA fetch failed; keeping committed snapshot: ${error.message}`
  );
});
