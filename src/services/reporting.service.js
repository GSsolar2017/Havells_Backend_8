// ===================================================================sab sahi hai bas time laga raha tha 22/06/2026

// const { QueryCommand } = require("@aws-sdk/lib-dynamodb");
// const dynamoDB = require("../aws/dynamodb");
// const sites = require("../constants/sites");
// const {
//   parseRecord,
//   getDateTimeRange,
//   sampleRows,
//   flattenVariables,
//   getVariableValue
// } = require("../helpers/reporting.helper");

// const COMMON_VARIABLES = [
//   "_latest_timestamp",
//   "solarPlantLive",
//   "solarGenerationToday",
//   "monthlySolarGeneration",
//   "lifetime",
//   "AC_Active_Power",
//   "kWh_Day_Active",
//   "kWh_Total_Active",
//   "kWh_Total_Import",
//   "kWh_Total_Export",
//   "AC_Current_A",
//   "AC_Current_B",
//   "AC_Current_C",
//   "AC_Voltage_AN",
//   "AC_Frequency",
//   "Power_Factor"
// ];

// const IST_OFFSET_MS = 5.5 * 60 * 60 * 1000;

// const SITE_ALIASES = {
//   havellsLt1: "ltPlant",
//   havellsLt2: "lt2Plant",
//   havellsIns: "insPlant",
//   havellsWire1: "wire1Plant",
//   havellsWire2: "wire2Plant",
//   havellsEhv: "ehvPlant",
//   Havells_Ht: "havellsHt",
//   Havells_HT: "havellsHt"
// };

// function normalizeSiteId(siteId) {
//   return SITE_ALIASES[siteId] || siteId;
// }

// function getSite(siteId) {
//   const normalizedSiteId = normalizeSiteId(siteId);
//   const site = sites[normalizedSiteId];
//   if (!site) {
//     const error = new Error(`Invalid site: ${siteId}`);
//     error.statusCode = 400;
//     throw error;
//   }
//   return { siteId: normalizedSiteId, site };
// }

// function getIstParts(timestamp) {
//   const date = new Date(new Date(timestamp).getTime() + IST_OFFSET_MS);
//   return {
//     year: date.getUTCFullYear(),
//     month: date.getUTCMonth(),
//     day: date.getUTCDate()
//   };
// }

// function toUtcIsoFromIst(year, month, day) {
//   return new Date(Date.UTC(year, month, day, 0, 0, 0, 0) - IST_OFFSET_MS).toISOString();
// }

// function getIstDayStartUtc(timestamp) {
//   const parts = getIstParts(timestamp);
//   return toUtcIsoFromIst(parts.year, parts.month, parts.day);
// }

// function getIstMonthStartUtc(timestamp) {
//   const parts = getIstParts(timestamp);
//   return toUtcIsoFromIst(parts.year, parts.month, 1);
// }

// async function queryLatest(site) {
//   const result = await dynamoDB.send(
//     new QueryCommand({
//       TableName: site.tableName,
//       KeyConditionExpression: "deviceId = :deviceId",
//       ExpressionAttributeValues: { ":deviceId": site.deviceId },
//       ScanIndexForward: false,
//       Limit: 1
//     })
//   );
//   return result.Items?.[0] || null;
// }

// async function queryFirstAfter(site, timestamp) {
//   const result = await dynamoDB.send(
//     new QueryCommand({
//       TableName: site.tableName,
//       KeyConditionExpression: "deviceId = :deviceId AND #ts >= :timestamp",
//       ExpressionAttributeNames: { "#ts": "timestamp" },
//       ExpressionAttributeValues: {
//         ":deviceId": site.deviceId,
//         ":timestamp": timestamp
//       },
//       ScanIndexForward: true,
//       Limit: 1
//     })
//   );
//   return result.Items?.[0] || null;
// }

// async function queryRange(site, start, end) {
//   const rows = [];
//   let ExclusiveStartKey;
//   do {
//     const result = await dynamoDB.send(
//       new QueryCommand({
//         TableName: site.tableName,
//         KeyConditionExpression: "deviceId = :deviceId AND #ts BETWEEN :start AND :end",
//         ExpressionAttributeNames: { "#ts": "timestamp" },
//         ExpressionAttributeValues: {
//           ":deviceId": site.deviceId,
//           ":start": start,
//           ":end": end
//         },
//         ScanIndexForward: true,
//         ExclusiveStartKey
//       })
//     );
//     rows.push(...(result.Items || []));
//     ExclusiveStartKey = result.LastEvaluatedKey;
//   } while (ExclusiveStartKey);
//   return rows;
// }

// async function getRecordContext(site, record, cache) {
//   const dayStart = getIstDayStartUtc(record.timestamp);
//   const monthStart = getIstMonthStartUtc(record.timestamp);
//   const dayKey = `${site.deviceId}:day:${dayStart}`;
//   const monthKey = `${site.deviceId}:month:${monthStart}`;

//   if (!cache.has(dayKey)) {
//     try {
//       const row = await queryFirstAfter(site, dayStart);
//       cache.set(dayKey, parseRecord(row || record || {}));
//     } catch {
//       cache.set(dayKey, parseRecord(record || {}));
//     }
//   }

//   if (!cache.has(monthKey)) {
//     try {
//       const row = await queryFirstAfter(site, monthStart);
//       cache.set(monthKey, parseRecord(row || record || {}));
//     } catch {
//       cache.set(monthKey, parseRecord(record || {}));
//     }
//   }

//   return {
//     dayStartInverters: cache.get(dayKey).inverters,
//     monthStartInverters: cache.get(monthKey).inverters
//   };
// }

// exports.getVariables = async (siteIds = []) => {
//   const selectedSiteIds = siteIds.length ? siteIds : Object.keys(sites);
//   const variables = new Map(COMMON_VARIABLES.map((name) => [name, 0]));

//   for (const siteId of selectedSiteIds) {
//     try {
//       const { site } = getSite(siteId);
//       const latest = await queryLatest(site);
//       if (!latest) continue;
//       const record = parseRecord(latest);
//       for (const name of flattenVariables(record)) variables.set(name, (variables.get(name) || 0) + 1);
//     } catch {
//       for (const name of COMMON_VARIABLES) variables.set(name, (variables.get(name) || 0) + 1);
//     }
//   }

//   return Array.from(variables.entries())
//     .sort(([a], [b]) => a.localeCompare(b))
//     .map(([name, count]) => ({ name, count: Math.max(1, count) }));
// };

// exports.generate = async ({ siteIds = [], variables = [], period = {} }) => {
//   if (!siteIds.length) {
//     const error = new Error("At least one site is required");
//     error.statusCode = 400;
//     throw error;
//   }
//   if (!variables.length) {
//     const error = new Error("At least one variable is required");
//     error.statusCode = 400;
//     throw error;
//   }

//   const range = getDateTimeRange(period);
//   const { start, end } = range;
//   const rows = [];
//   const contextCache = new Map();
//   const meta = { range, counts: {} };

//   for (const requestedSiteId of siteIds) {
//     let siteId = normalizeSiteId(requestedSiteId);
//     let siteName = requestedSiteId;
//     try {
//       const siteConfig = getSite(requestedSiteId);
//       siteId = siteConfig.siteId;
//       const site = siteConfig.site;
//       siteName = site.siteName || siteId;
//       const rawRows = await queryRange(site, start, end);
//       const sampledRows = sampleRows(rawRows.map(parseRecord), period.interval);
//       meta.counts[siteId] = {
//         rawRows: rawRows.length,
//         sampledRows: sampledRows.length
//       };

//       for (const record of sampledRows) {
//         const context = await getRecordContext(site, record, contextCache);
//         const row = { siteId, siteName: site.siteName, timestamp: record.timestamp };
//         for (const variable of variables) row[variable] = getVariableValue(record, variable, context);
//         rows.push(row);
//       }
//     } catch (error) {
//       rows.push({ siteId, siteName, timestamp: "", error: error.message });
//       meta.counts[siteId] = {
//         rawRows: 0,
//         sampledRows: 0,
//         error: error.message
//       };
//     }
//   }

//   return { success: true, config: { siteIds, variables, period }, meta, rows };
// };

// ++++++++++++++  heap memory

// const { QueryCommand } = require("@aws-sdk/lib-dynamodb");
// const dynamoDB = require("../aws/dynamodb");
// const sites = require("../constants/sites");
// const {
//   parseRecord,
//   getDateTimeRange,
//   sampleRows,
//   flattenVariables,
//   getVariableValue
// } = require("../helpers/reporting.helper");

// const COMMON_VARIABLES = [
//   "_latest_timestamp",
//   "solarPlantLive",
//   "solarGenerationToday",
//   "monthlySolarGeneration",
//   "lifetime",
//   "AC_Active_Power",
//   "kWh_Day_Active",
//   "kWh_Total_Active",
//   "kWh_Total_Import",
//   "kWh_Total_Export",
//   "AC_Current_A",
//   "AC_Current_B",
//   "AC_Current_C",
//   "AC_Voltage_AN",
//   "AC_Frequency",
//   "Power_Factor"
// ];

// const IST_OFFSET_MS = 5.5 * 60 * 60 * 1000;
// const REPORT_QUERY_CONCURRENCY = Number(process.env.REPORT_QUERY_CONCURRENCY || 4);
// const REPORT_CACHE_TTL_MS = Number(process.env.REPORT_CACHE_TTL_MS || 30_000);
// const REPORT_CACHE_MAX_ITEMS = Number(process.env.REPORT_CACHE_MAX_ITEMS || 250);

// const REPORT_FIELDS = ["timestamp", "inverters", "meters", "sensors", "plants"];
// const cache = new Map();

// const SITE_ALIASES = {
//   havellsLt1: "ltPlant",
//   havellsLt2: "lt2Plant",
//   havellsIns: "insPlant",
//   havellsWire1: "wire1Plant",
//   havellsWire2: "wire2Plant",
//   havellsEhv: "ehvPlant",
//   Havells_Ht: "havellsHt",
//   Havells_HT: "havellsHt"
// };

// // ============================
// // Basic Helpers
// // ============================

// function normalizeSiteId(siteId) {
//   return SITE_ALIASES[siteId] || siteId;
// }

// function getSite(siteId) {
//   const normalizedSiteId = normalizeSiteId(siteId);
//   const site = sites[normalizedSiteId];

//   if (!site) {
//     const error = new Error(`Invalid site: ${siteId}`);
//     error.statusCode = 400;
//     throw error;
//   }

//   return {
//     siteId: normalizedSiteId,
//     site
//   };
// }

// function badRequest(message) {
//   const error = new Error(message);
//   error.statusCode = 400;
//   return error;
// }

// function cacheKey(parts) {
//   return parts.filter(Boolean).join("|");
// }

// function getCached(key) {
//   const cached = cache.get(key);
//   if (!cached) return null;

//   if (Date.now() > cached.expiresAt) {
//     cache.delete(key);
//     return null;
//   }

//   return cached.value;
// }

// function setCached(key, value) {
//   if (cache.size >= REPORT_CACHE_MAX_ITEMS) {
//     cache.delete(cache.keys().next().value);
//   }

//   cache.set(key, {
//     value,
//     expiresAt: Date.now() + REPORT_CACHE_TTL_MS
//   });

//   return value;
// }

// async function mapWithConcurrency(items, limit, mapper) {
//   const results = new Array(items.length);
//   let cursor = 0;

//   async function worker() {
//     while (cursor < items.length) {
//       const current = cursor;
//       cursor += 1;
//       results[current] = await mapper(items[current], current);
//     }
//   }

//   await Promise.all(
//     Array.from({ length: Math.min(limit, items.length) }, worker)
//   );

//   return results;
// }

// // ============================
// // IST Date Helpers
// // ============================

// function getIstParts(timestamp) {
//   const date = new Date(new Date(timestamp).getTime() + IST_OFFSET_MS);

//   return {
//     year: date.getUTCFullYear(),
//     month: date.getUTCMonth(),
//     day: date.getUTCDate()
//   };
// }

// function toUtcIsoFromIst(year, month, day) {
//   return new Date(
//     Date.UTC(year, month, day, 0, 0, 0, 0) - IST_OFFSET_MS
//   ).toISOString();
// }

// function getIstDayStartUtc(timestamp) {
//   const parts = getIstParts(timestamp);
//   return toUtcIsoFromIst(parts.year, parts.month, parts.day);
// }

// function getIstMonthStartUtc(timestamp) {
//   const parts = getIstParts(timestamp);
//   return toUtcIsoFromIst(parts.year, parts.month, 1);
// }

// // ============================
// // DynamoDB Helpers
// // ============================

// function buildProjection(fields = []) {
//   if (!fields.length) return {};

//   const names = {};
//   const projected = fields.map((field, index) => {
//     const token = `#p${index}`;
//     names[token] = field;
//     return token;
//   });

//   return {
//     ProjectionExpression: projected.join(", "),
//     ExpressionAttributeNames: names
//   };
// }

// async function queryLatest(site, fields = REPORT_FIELDS) {
//   const projection = buildProjection(fields);
//   const key = cacheKey(["latest", site.tableName, site.deviceId, fields.join(",")]);
//   const cached = getCached(key);
//   if (cached) return cached;

//   const result = await dynamoDB.send(
//     new QueryCommand({
//       TableName: site.tableName,
//       KeyConditionExpression: "deviceId = :deviceId",
//       ExpressionAttributeValues: {
//         ":deviceId": site.deviceId
//       },
//       ScanIndexForward: false,
//       Limit: 1,
//       ProjectionExpression: projection.ProjectionExpression,
//       ExpressionAttributeNames: projection.ExpressionAttributeNames
//     })
//   );

//   return setCached(key, result.Items?.[0] || null);
// }

// async function queryFirstAfter(site, timestamp, fields = REPORT_FIELDS) {
//   const projection = buildProjection(fields);
//   const key = cacheKey(["firstAfter", site.tableName, site.deviceId, timestamp, fields.join(",")]);
//   const cached = getCached(key);
//   if (cached) return cached;

//   const result = await dynamoDB.send(
//     new QueryCommand({
//       TableName: site.tableName,
//       KeyConditionExpression: "deviceId = :deviceId AND #ts >= :timestamp",
//       ExpressionAttributeNames: {
//         "#ts": "timestamp",
//         ...(projection.ExpressionAttributeNames || {})
//       },
//       ExpressionAttributeValues: {
//         ":deviceId": site.deviceId,
//         ":timestamp": timestamp
//       },
//       ScanIndexForward: true,
//       Limit: 1,
//       ProjectionExpression: projection.ProjectionExpression
//     })
//   );

//   return setCached(key, result.Items?.[0] || null);
// }

// async function queryRange(site, start, end, fields = REPORT_FIELDS) {
//   const projection = buildProjection(fields);
//   const key = cacheKey(["range", site.tableName, site.deviceId, start, end, fields.join(",")]);
//   const cached = getCached(key);
//   if (cached) return cached;

//   const rows = [];
//   let ExclusiveStartKey;

//   do {
//     const result = await dynamoDB.send(
//       new QueryCommand({
//         TableName: site.tableName,
//         KeyConditionExpression: "deviceId = :deviceId AND #ts BETWEEN :start AND :end",
//         ExpressionAttributeNames: {
//           "#ts": "timestamp",
//           ...(projection.ExpressionAttributeNames || {})
//         },
//         ExpressionAttributeValues: {
//           ":deviceId": site.deviceId,
//           ":start": start,
//           ":end": end
//         },
//         ScanIndexForward: true,
//         ExclusiveStartKey,
//         ProjectionExpression: projection.ProjectionExpression
//       })
//     );

//     rows.push(...(result.Items || []));
//     ExclusiveStartKey = result.LastEvaluatedKey;
//   } while (ExclusiveStartKey);

//   return setCached(key, rows);
// }

// // ============================
// // Report Context Helpers
// // ============================

// async function getBaselineRecord(site, timestamp, fallbackRecord, contextCache) {
//   if (!contextCache.has(timestamp)) {
//     try {
//       const row = await queryFirstAfter(site, timestamp, ["timestamp", "inverters"]);
//       contextCache.set(timestamp, parseRecord(row || fallbackRecord || {}));
//     } catch {
//       contextCache.set(timestamp, parseRecord(fallbackRecord || {}));
//     }
//   }

//   return contextCache.get(timestamp);
// }

// async function prefetchContexts(site, records, contextCache) {
//   const timestamps = new Map();

//   for (const record of records) {
//     const dayStart = getIstDayStartUtc(record.timestamp);
//     const monthStart = getIstMonthStartUtc(record.timestamp);

//     if (!timestamps.has(dayStart)) timestamps.set(dayStart, record);
//     if (!timestamps.has(monthStart)) timestamps.set(monthStart, record);
//   }

//   await mapWithConcurrency(
//     Array.from(timestamps.entries()),
//     REPORT_QUERY_CONCURRENCY,
//     ([timestamp, fallbackRecord]) =>
//       getBaselineRecord(site, timestamp, fallbackRecord, contextCache)
//   );
// }

// function buildContext(record, contextCache) {
//   const dayStart = getIstDayStartUtc(record.timestamp);
//   const monthStart = getIstMonthStartUtc(record.timestamp);

//   return {
//     dayStartInverters: contextCache.get(dayStart)?.inverters || {},
//     monthStartInverters: contextCache.get(monthStart)?.inverters || {}
//   };
// }

// // ============================
// // Public APIs
// // ============================

// exports.getVariables = async (siteIds = []) => {
//   const selectedSiteIds = siteIds.length ? siteIds : Object.keys(sites);
//   const variables = new Map(COMMON_VARIABLES.map((name) => [name, 0]));

//   await mapWithConcurrency(
//     selectedSiteIds,
//     REPORT_QUERY_CONCURRENCY,
//     async (siteId) => {
//       try {
//         const { site } = getSite(siteId);
//         const latest = await queryLatest(site);
//         if (!latest) return;

//         const record = parseRecord(latest);
//         for (const name of flattenVariables(record)) {
//           variables.set(name, (variables.get(name) || 0) + 1);
//         }
//       } catch {
//         for (const name of COMMON_VARIABLES) {
//           variables.set(name, (variables.get(name) || 0) + 1);
//         }
//       }
//     }
//   );

//   return Array.from(variables.entries())
//     .sort(([a], [b]) => a.localeCompare(b))
//     .map(([name, count]) => ({
//       name,
//       count: Math.max(1, count)
//     }));
// };

// exports.generate = async ({ siteIds = [], variables = [], period = {} }) => {
//   if (!siteIds.length) throw badRequest("At least one site is required");
//   if (!variables.length) throw badRequest("At least one variable is required");

//   const range = getDateTimeRange(period);
//   const { start, end } = range;
//   const meta = { range, counts: {} };

//   const siteResults = await mapWithConcurrency(
//     siteIds,
//     REPORT_QUERY_CONCURRENCY,
//     async (requestedSiteId) => {
//       let siteId = normalizeSiteId(requestedSiteId);
//       let siteName = requestedSiteId;

//       try {
//         const siteConfig = getSite(requestedSiteId);
//         siteId = siteConfig.siteId;
//         const site = siteConfig.site;
//         siteName = site.siteName || siteId;

//         const rawRows = await queryRange(site, start, end);
//         const sampledRows = sampleRows(rawRows.map(parseRecord), period.interval);
//         const contextCache = new Map();

//         await prefetchContexts(site, sampledRows, contextCache);

//         meta.counts[siteId] = {
//           rawRows: rawRows.length,
//           sampledRows: sampledRows.length
//         };

//         return sampledRows.map((record) => {
//           const context = buildContext(record, contextCache);
//           const row = {
//             siteId,
//             siteName,
//             timestamp: record.timestamp
//           };

//           for (const variable of variables) {
//             row[variable] = getVariableValue(record, variable, context);
//           }

//           return row;
//         });

//       } catch (error) {
//         meta.counts[siteId] = {
//           rawRows: 0,
//           sampledRows: 0,
//           error: error.message
//         };

//         return [{
//           siteId,
//           siteName,
//           timestamp: "",
//           error: error.message
//         }];
//       }
//     }
//   );

//   return {
//     success: true,
//     config: { siteIds, variables, period },
//     meta,
//     rows: siteResults.flat()
//   };
// };


const { QueryCommand } = require("@aws-sdk/lib-dynamodb");
const dynamoDB = require("../aws/dynamodb");
const sites = require("../constants/sites");
const {
  parseRecord,
  getDateTimeRange,
  sampleRows,
  flattenVariables,
  getVariableValue
} = require("../helpers/reporting.helper");

const COMMON_VARIABLES = [
  "_latest_timestamp",
  "solarPlantLive",
  "solarGenerationToday",
  "monthlySolarGeneration",
  "lifetime",
  "AC_Active_Power",
  "kWh_Day_Active",
  "kWh_Total_Active",
  "kWh_Total_Import",
  "kWh_Total_Export",
  "AC_Current_A",
  "AC_Current_B",
  "AC_Current_C",
  "AC_Voltage_AN",
  "AC_Frequency",
  "Power_Factor"
];

const IST_OFFSET_MS = 5.5 * 60 * 60 * 1000;
const REPORT_QUERY_CONCURRENCY = Number(process.env.REPORT_QUERY_CONCURRENCY || 4);
const REPORT_CACHE_TTL_MS = Number(process.env.REPORT_CACHE_TTL_MS || 30_000);
const REPORT_CACHE_MAX_ITEMS = Number(process.env.REPORT_CACHE_MAX_ITEMS || 250);

const REPORT_FIELDS = ["timestamp", "inverters", "meters", "sensors", "plants"];
const cache = new Map();

const SITE_ALIASES = {
  havellsLt1: "ltPlant",
  havellsLt2: "lt2Plant",
  havellsIns: "insPlant",
  havellsWire1: "wire1Plant",
  havellsWire2: "wire2Plant",
  havellsEhv: "ehvPlant",
  Havells_Ht: "havellsHt",
  Havells_HT: "havellsHt"
};

// ============================
// Basic Helpers
// ============================

function normalizeSiteId(siteId) {
  return SITE_ALIASES[siteId] || siteId;
}

function getSite(siteId) {
  const normalizedSiteId = normalizeSiteId(siteId);
  const site = sites[normalizedSiteId];

  if (!site) {
    const error = new Error(`Invalid site: ${siteId}`);
    error.statusCode = 400;
    throw error;
  }

  return {
    siteId: normalizedSiteId,
    site
  };
}

function badRequest(message) {
  const error = new Error(message);
  error.statusCode = 400;
  return error;
}

function cacheKey(parts) {
  return parts.filter(Boolean).join("|");
}

function getCached(key) {
  const cached = cache.get(key);
  if (!cached) return null;

  if (Date.now() > cached.expiresAt) {
    cache.delete(key);
    return null;
  }

  return cached.value;
}

function setCached(key, value) {
  if (cache.size >= REPORT_CACHE_MAX_ITEMS) {
    cache.delete(cache.keys().next().value);
  }

  cache.set(key, {
    value,
    expiresAt: Date.now() + REPORT_CACHE_TTL_MS
  });

  return value;
}

async function mapWithConcurrency(items, limit, mapper) {
  const results = new Array(items.length);
  let cursor = 0;

  async function worker() {
    while (cursor < items.length) {
      const current = cursor;
      cursor += 1;
      results[current] = await mapper(items[current], current);
    }
  }

  await Promise.all(
    Array.from({ length: Math.min(limit, items.length) }, worker)
  );

  return results;
}

// ============================
// IST Date Helpers
// ============================

function getIstParts(timestamp) {
  const date = new Date(new Date(timestamp).getTime() + IST_OFFSET_MS);

  return {
    year: date.getUTCFullYear(),
    month: date.getUTCMonth(),
    day: date.getUTCDate()
  };
}

function toUtcIsoFromIst(year, month, day) {
  return new Date(
    Date.UTC(year, month, day, 0, 0, 0, 0) - IST_OFFSET_MS
  ).toISOString();
}

function getIstDayStartUtc(timestamp) {
  const parts = getIstParts(timestamp);
  return toUtcIsoFromIst(parts.year, parts.month, parts.day);
}

function getIstMonthStartUtc(timestamp) {
  const parts = getIstParts(timestamp);
  return toUtcIsoFromIst(parts.year, parts.month, 1);
}

// ============================
// DynamoDB Helpers
// ============================

function buildProjection(fields = []) {
  if (!fields.length) return {};

  const names = {};
  const projected = fields.map((field, index) => {
    const token = `#p${index}`;
    names[token] = field;
    return token;
  });

  return {
    ProjectionExpression: projected.join(", "),
    ExpressionAttributeNames: names
  };
}

async function queryLatest(site, fields = REPORT_FIELDS) {
  const projection = buildProjection(fields);
  const key = cacheKey(["latest", site.tableName, site.deviceId, fields.join(",")]);
  const cached = getCached(key);
  if (cached) return cached;

  const result = await dynamoDB.send(
    new QueryCommand({
      TableName: site.tableName,
      KeyConditionExpression: "deviceId = :deviceId",
      ExpressionAttributeValues: {
        ":deviceId": site.deviceId
      },
      ScanIndexForward: false,
      Limit: 1,
      ProjectionExpression: projection.ProjectionExpression,
      ExpressionAttributeNames: projection.ExpressionAttributeNames
    })
  );

  return setCached(key, result.Items?.[0] || null);
}

async function queryFirstAfter(site, timestamp, fields = REPORT_FIELDS) {
  const projection = buildProjection(fields);
  const key = cacheKey(["firstAfter", site.tableName, site.deviceId, timestamp, fields.join(",")]);
  const cached = getCached(key);
  if (cached) return cached;

  const result = await dynamoDB.send(
    new QueryCommand({
      TableName: site.tableName,
      KeyConditionExpression: "deviceId = :deviceId AND #ts >= :timestamp",
      ExpressionAttributeNames: {
        "#ts": "timestamp",
        ...(projection.ExpressionAttributeNames || {})
      },
      ExpressionAttributeValues: {
        ":deviceId": site.deviceId,
        ":timestamp": timestamp
      },
      ScanIndexForward: true,
      Limit: 1,
      ProjectionExpression: projection.ProjectionExpression
    })
  );

  return setCached(key, result.Items?.[0] || null);
}

async function queryRange(site, start, end, fields = REPORT_FIELDS) {
  const projection = buildProjection(fields);

  const rows = [];
  let ExclusiveStartKey;

  do {
    const result = await dynamoDB.send(
      new QueryCommand({
        TableName: site.tableName,
        KeyConditionExpression: "deviceId = :deviceId AND #ts BETWEEN :start AND :end",
        ExpressionAttributeNames: {
          "#ts": "timestamp",
          ...(projection.ExpressionAttributeNames || {})
        },
        ExpressionAttributeValues: {
          ":deviceId": site.deviceId,
          ":start": start,
          ":end": end
        },
        ScanIndexForward: true,
        ExclusiveStartKey,
        ProjectionExpression: projection.ProjectionExpression
      })
    );

    rows.push(...(result.Items || []));
    ExclusiveStartKey = result.LastEvaluatedKey;
  } while (ExclusiveStartKey);

  return rows;
}

// ============================
// Report Context Helpers
// ============================

async function getBaselineRecord(site, timestamp, fallbackRecord, contextCache) {
  if (!contextCache.has(timestamp)) {
    try {
      const row = await queryFirstAfter(site, timestamp, ["timestamp", "inverters"]);
      contextCache.set(timestamp, parseRecord(row || fallbackRecord || {}));
    } catch {
      contextCache.set(timestamp, parseRecord(fallbackRecord || {}));
    }
  }

  return contextCache.get(timestamp);
}

async function prefetchContexts(site, records, contextCache) {
  const timestamps = new Map();

  for (const record of records) {
    const dayStart = getIstDayStartUtc(record.timestamp);
    const monthStart = getIstMonthStartUtc(record.timestamp);

    if (!timestamps.has(dayStart)) timestamps.set(dayStart, record);
    if (!timestamps.has(monthStart)) timestamps.set(monthStart, record);
  }

  await mapWithConcurrency(
    Array.from(timestamps.entries()),
    REPORT_QUERY_CONCURRENCY,
    ([timestamp, fallbackRecord]) =>
      getBaselineRecord(site, timestamp, fallbackRecord, contextCache)
  );
}

function buildContext(record, contextCache) {
  const dayStart = getIstDayStartUtc(record.timestamp);
  const monthStart = getIstMonthStartUtc(record.timestamp);

  return {
    dayStartInverters: contextCache.get(dayStart)?.inverters || {},
    monthStartInverters: contextCache.get(monthStart)?.inverters || {}
  };
}

// ============================
// Public APIs
// ============================

exports.getVariables = async (siteIds = []) => {
  const selectedSiteIds = siteIds.length ? siteIds : Object.keys(sites);
  const variables = new Map(COMMON_VARIABLES.map((name) => [name, 0]));

  await mapWithConcurrency(
    selectedSiteIds,
    REPORT_QUERY_CONCURRENCY,
    async (siteId) => {
      try {
        const { site } = getSite(siteId);
        const latest = await queryLatest(site);
        if (!latest) return;

        const record = parseRecord(latest);
        for (const name of flattenVariables(record)) {
          variables.set(name, (variables.get(name) || 0) + 1);
        }
      } catch {
        for (const name of COMMON_VARIABLES) {
          variables.set(name, (variables.get(name) || 0) + 1);
        }
      }
    }
  );

  return Array.from(variables.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([name, count]) => ({
      name,
      count: Math.max(1, count)
    }));
};

exports.generate = async ({ siteIds = [], variables = [], period = {} }) => {
  if (!siteIds.length) throw badRequest("At least one site is required");
  if (!variables.length) throw badRequest("At least one variable is required");

  const range = getDateTimeRange(period);
  const { start, end } = range;
  const meta = { range, counts: {} };

  const siteResults = await mapWithConcurrency(
    siteIds,
    REPORT_QUERY_CONCURRENCY,
    async (requestedSiteId) => {
      let siteId = normalizeSiteId(requestedSiteId);
      let siteName = requestedSiteId;

      try {
        const siteConfig = getSite(requestedSiteId);
        siteId = siteConfig.siteId;
        const site = siteConfig.site;
        siteName = site.siteName || siteId;

        const rawRows = await queryRange(site, start, end);
        const sampledRows = sampleRows(rawRows.map(parseRecord), period.interval);
        const contextCache = new Map();

        await prefetchContexts(site, sampledRows, contextCache);

        meta.counts[siteId] = {
          rawRows: rawRows.length,
          sampledRows: sampledRows.length
        };

        return sampledRows.map((record) => {
          const context = buildContext(record, contextCache);
          const row = {
            siteId,
            siteName,
            timestamp: record.timestamp
          };

          for (const variable of variables) {
            row[variable] = getVariableValue(record, variable, context);
          }

          return row;
        });

      } catch (error) {
        meta.counts[siteId] = {
          rawRows: 0,
          sampledRows: 0,
          error: error.message
        };

        return [{
          siteId,
          siteName,
          timestamp: "",
          error: error.message
        }];
      }
    }
  );

  return {
    success: true,
    config: { siteIds, variables, period },
    meta,
    rows: siteResults.flat()
  };
};
