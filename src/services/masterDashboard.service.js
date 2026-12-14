// ===============================================Sab sahi hai lekin time laga raha tha 22/06/2026
// const {
//    DynamoDBClient,
//    QueryCommand
// } = require("@aws-sdk/client-dynamodb");

// const {
//    unmarshall
// } = require("@aws-sdk/util-dynamodb");

// const sites =
//    require("../constants/sites");

// const dynamodb =
//    new DynamoDBClient({
//       region: "ap-south-1"
//    });

// const MAX_DAILY_GENERATION = 20000;
// const MAX_INVERTER_DAILY_GENERATION = 2000;

// // ============================
// // HELPERS
// // ============================

// function parseData(value) {
//    if (!value) return {};

//    if (typeof value === "object") {
//       return value;
//    }

//    try {
//       return JSON.parse(value);
//    } catch {
//       return {};
//    }
// }

// function toNumber(value) {
//    return Number(value || 0);
// }

// function round(value) {
//    return Number(
//       toNumber(value).toFixed(2)
//    );
// }

// function getMonthRange(date) {
//    const selected =
//       date ? new Date(date) : new Date();

//    const start =
//       new Date(
//          Date.UTC(
//             selected.getUTCFullYear(),
//             selected.getUTCMonth(),
//             1,
//             0,
//             0,
//             0
//          )
//       );

//    const end =
//       new Date(
//          Date.UTC(
//             selected.getUTCFullYear(),
//             selected.getUTCMonth(),
//             selected.getUTCDate(),
//             23,
//             59,
//             59
//          )
//       );

//    return {
//       start: start.toISOString(),
//       end: end.toISOString()
//    };
// }

// function getSolarLiveKW(inverters = {}) {
//    let totalWatt = 0;

//    for (const key in inverters) {
//       totalWatt += toNumber(
//          inverters[key]?.AC_Active_Power
//       );
//    }

//    return round(totalWatt / 1000);
// }

// function getDayGeneration(
//    firstInverters = {},
//    lastInverters = {}
// ) {
//    let totalDelta = 0;
//    let latestDayTotal = 0;

//    const inverterKeys =
//       new Set([
//          ...Object.keys(firstInverters),
//          ...Object.keys(lastInverters)
//       ]);

//    for (const key of inverterKeys) {
//       const firstTotal =
//          toNumber(
//             firstInverters?.[key]?.kWh_Total_Active
//          );

//       const lastTotal =
//          toNumber(
//             lastInverters?.[key]?.kWh_Total_Active
//          );

//       const dayActive =
//          toNumber(
//             lastInverters?.[key]?.kWh_Day_Active
//          );

//       const diff =
//          lastTotal - firstTotal;

//       if (
//          diff >= 0 &&
//          diff <= MAX_INVERTER_DAILY_GENERATION
//       ) {
//          totalDelta += diff;
//       }

//       latestDayTotal += dayActive;
//    }

//    if (
//       latestDayTotal > 0 &&
//       (
//          totalDelta <= 0 ||
//          totalDelta > latestDayTotal * 3
//       )
//    ) {
//       return latestDayTotal;
//    }

//    return totalDelta;
// }

// function isValidGeneration(value) {
//    return (
//       Number.isFinite(value) &&
//       value >= 0 &&
//       value <= MAX_DAILY_GENERATION
//    );
// }

// // ============================
// // DYNAMODB HELPERS
// // ============================

// async function getLatestRecord(site) {
//    const result =
//       await dynamodb.send(
//          new QueryCommand({
//             TableName:
//                site.tableName,

//             KeyConditionExpression:
//                "deviceId = :deviceId AND #ts >= :start",

//             ExpressionAttributeNames: {
//                "#ts": "timestamp"
//             },

//             ExpressionAttributeValues: {
//                ":deviceId": {
//                   S: site.deviceId
//                },
//                ":start": {
//                   S: "2020-01-01T00:00:00.000Z"
//                }
//             },

//             ScanIndexForward: false,
//             Limit: 1
//          })
//       );

//    if (!result.Items?.length) {
//       return null;
//    }

//    return unmarshall(
//       result.Items[0]
//    );
// }

// async function getRows(
//    site,
//    start,
//    end
// ) {
//    let items = [];
//    let lastKey;

//    do {
//       const response =
//          await dynamodb.send(
//             new QueryCommand({
//                TableName:
//                   site.tableName,

//                KeyConditionExpression:
//                   "deviceId = :deviceId AND #ts BETWEEN :start AND :end",

//                ExpressionAttributeNames: {
//                   "#ts": "timestamp"
//                },

//                ExpressionAttributeValues: {
//                   ":deviceId": {
//                      S: site.deviceId
//                   },
//                   ":start": {
//                      S: start
//                   },
//                   ":end": {
//                      S: end
//                   }
//                },

//                ScanIndexForward: true,
//                ExclusiveStartKey: lastKey
//             })
//          );

//       items.push(
//          ...(response.Items || [])
//       );

//       lastKey =
//          response.LastEvaluatedKey;

//    } while (lastKey);

//    return items.map(item =>
//       unmarshall(item)
//    );
// }

// // ============================
// // MASTER LIVE CARDS
// // ============================

// exports.getMasterLiveGeneration =
//    async () => {

//       const siteEntries =
//          Object.entries(sites);

//       const cards =
//          await Promise.all(
//             siteEntries.map(
//                async ([siteId, site]) => {

//                   try {
//                      const latest =
//                         await getLatestRecord(site);

//                      if (!latest) {
//                         return {
//                            siteId,
//                            siteName:
//                               site.siteName,
//                            timestamp: null,
//                            loggerOnline: false,
//                            liveGenerationKW: 0,
//                            inverterCount: 0
//                         };
//                      }

//                      const inverters =
//                         parseData(
//                            latest.inverters
//                         );

//                      return {
//                         siteId,
//                         siteName:
//                            site.siteName,
//                         timestamp:
//                            latest.timestamp,
//                         loggerOnline: true,

//                         liveGenerationKW:
//                            getSolarLiveKW(
//                               inverters
//                            ),

//                         inverterCount:
//                            Object.keys(
//                               inverters
//                            ).length
//                      };

//                   } catch (err) {
//                      return {
//                         siteId,
//                         siteName:
//                            site.siteName,
//                         timestamp: null,
//                         loggerOnline: false,
//                         liveGenerationKW: 0,
//                         inverterCount: 0,
//                         error:
//                            err.message
//                      };
//                   }
//                }
//             )
//          );

//       const totalLiveGenerationKW =
//          cards.reduce((sum, site) => {
//             return (
//                sum +
//                toNumber(
//                   site.liveGenerationKW
//                )
//             );
//          }, 0);

//       return {
//          success: true,

//          totalLiveGenerationKW:
//             round(
//                totalLiveGenerationKW
//             ),

//          cards
//       };
//    };

// // ============================
// // MASTER LIVE GENERATION GRAPH
// // Month start se selected date tak
// // Formula:
// // Current day's last payload inverter kWh_Total_Active sum
// // minus
// // same day's first payload inverter kWh_Total_Active sum
// // fallback: kWh_Day_Active sum
// // ============================

// exports.getMasterLiveGenerationGraph =
//    async (date) => {

//       const {
//          start,
//          end
//       } = getMonthRange(date);

//       const siteEntries =
//          Object.entries(sites);

//       const allDatesSet =
//          new Set();

//       const siteWiseData = {};

//       await Promise.all(
//          siteEntries.map(
//             async ([siteId, site]) => {

//                try {
//                   const rows =
//                      await getRows(
//                         site,
//                         start,
//                         end
//                      );

//                   const dayMapRaw = {};

//                   for (const row of rows) {
//                      if (!row.timestamp) {
//                         continue;
//                      }

//                      const day =
//                         row.timestamp
//                            .slice(0, 10);

//                      if (!dayMapRaw[day]) {
//                         dayMapRaw[day] = {
//                            first: row,
//                            last: row
//                         };
//                      }

//                      dayMapRaw[day].last =
//                         row;

//                      allDatesSet.add(day);
//                   }

//                   const dayMap = {};

//                   for (const day in dayMapRaw) {
//                      const firstInverters =
//                         parseData(
//                            dayMapRaw[day]
//                               .first
//                               .inverters
//                         );

//                      const lastInverters =
//                         parseData(
//                            dayMapRaw[day]
//                               .last
//                               .inverters
//                         );

//                      let generation =
//                         getDayGeneration(
//                            firstInverters,
//                            lastInverters
//                         );

//                      if (
//                         !isValidGeneration(
//                            generation
//                         )
//                      ) {
//                         generation = 0;
//                      }

//                      dayMap[day] = {
//                         firstTimestamp:
//                            dayMapRaw[day]
//                               .first
//                               .timestamp,

//                         lastTimestamp:
//                            dayMapRaw[day]
//                               .last
//                               .timestamp,

//                         generation:
//                            round(generation)
//                      };
//                   }

//                   siteWiseData[siteId] = {
//                      siteName:
//                         site.siteName,
//                      dayMap
//                   };

//                } catch (err) {
//                   siteWiseData[siteId] = {
//                      siteName:
//                         site.siteName,
//                      dayMap: {},
//                      error:
//                         err.message
//                   };
//                }
//             }
//          )
//       );

//       const dates =
//          Array.from(allDatesSet)
//             .sort();

//       const data =
//          dates.map(day => {

//             const row = {
//                date: day
//             };

//             for (
//                const [siteId]
//                of siteEntries
//             ) {
//                row[siteId] =
//                   round(
//                      siteWiseData?.[siteId]
//                         ?.dayMap?.[day]
//                         ?.generation || 0
//                   );
//             }

//             row.totalGeneration =
//                round(
//                   siteEntries.reduce(
//                      (sum, [siteId]) => {
//                         return (
//                            sum +
//                            toNumber(
//                               row[siteId]
//                            )
//                         );
//                      },
//                      0
//                   )
//                );

//             return row;
//          });

//       const series =
//          siteEntries.map(
//             ([siteId, site]) => ({
//                key: siteId,
//                label:
//                   site.siteName
//             })
//          );

//       return {
//          success: true,
//          start,
//          end,
//          series,
//          data
//       };
//    };


// Heap memory
// ==============

// const {
//    DynamoDBClient,
//    QueryCommand
// } = require("@aws-sdk/client-dynamodb");

// const {
//    unmarshall
// } = require("@aws-sdk/util-dynamodb");

// const sites =
//    require("../constants/sites");

// const dynamodb =
//    new DynamoDBClient({
//       region:
//          process.env.AWS_REGION || "ap-south-1"
//    });

// const MAX_DAILY_GENERATION = 20_000;
// const MAX_INVERTER_DAILY_GENERATION = 2_000;
// const QUERY_CONCURRENCY = Number(process.env.MASTER_QUERY_CONCURRENCY || 6);
// const CACHE_TTL_MS = Number(process.env.MASTER_CACHE_TTL_MS || 45_000);
// const CACHE_MAX_ITEMS = Number(process.env.MASTER_CACHE_MAX_ITEMS || 300);

// const cache = new Map();

// // ============================
// // Basic Helpers
// // ============================

// function parseData(value) {
//    if (!value) return {};
//    if (typeof value === "object") return value;

//    try {
//       const parsed = JSON.parse(value);
//       return parsed && typeof parsed === "object" ? parsed : {};
//    } catch {
//       return {};
//    }
// }

// function toNumber(value) {
//    const number = Number(value);
//    return Number.isFinite(number) ? number : 0;
// }

// function round(value, digits = 2) {
//    return Number(toNumber(value).toFixed(digits));
// }

// function cacheKey(parts) {
//    return parts.filter(Boolean).join("|");
// }

// function getCached(key) {
//    const cached = cache.get(key);
//    if (!cached) return null;

//    if (Date.now() > cached.expiresAt) {
//       cache.delete(key);
//       return null;
//    }

//    return cached.value;
// }

// function setCached(key, value) {
//    if (cache.size >= CACHE_MAX_ITEMS) {
//       cache.delete(cache.keys().next().value);
//    }

//    cache.set(key, {
//       value,
//       expiresAt:
//          Date.now() + CACHE_TTL_MS
//    });

//    return value;
// }

// function parseDate(date) {
//    const selected =
//       date ? new Date(`${date}T00:00:00.000Z`) : new Date();

//    if (Number.isNaN(selected.getTime())) {
//       const error = new Error("Invalid date. Use YYYY-MM-DD.");
//       error.statusCode = 400;
//       throw error;
//    }

//    return selected;
// }

// function getMonthDayRanges(date) {
//    const selected = parseDate(date);
//    const year = selected.getUTCFullYear();
//    const month = selected.getUTCMonth();
//    const selectedDay = selected.getUTCDate();

//    return Array.from({ length: selectedDay }, (_, index) => {
//       const day =
//          new Date(Date.UTC(year, month, index + 1));

//       const start =
//          new Date(
//             Date.UTC(
//                day.getUTCFullYear(),
//                day.getUTCMonth(),
//                day.getUTCDate(),
//                0,
//                0,
//                0,
//                0
//             )
//          );

//       const end =
//          new Date(
//             Date.UTC(
//                day.getUTCFullYear(),
//                day.getUTCMonth(),
//                day.getUTCDate(),
//                23,
//                59,
//                59,
//                999
//             )
//          );

//       return {
//          date:
//             start.toISOString().slice(0, 10),
//          start:
//             start.toISOString(),
//          end:
//             end.toISOString()
//       };
//    });
// }

// async function mapWithConcurrency(items, limit, mapper) {
//    const results = new Array(items.length);
//    let cursor = 0;

//    async function worker() {
//       while (cursor < items.length) {
//          const current = cursor;
//          cursor += 1;
//          results[current] =
//             await mapper(items[current], current);
//       }
//    }

//    await Promise.all(
//       Array.from(
//          { length: Math.min(limit, items.length) },
//          worker
//       )
//    );

//    return results;
// }

// // ============================
// // Metric Helpers
// // ============================

// function getSolarLiveKW(inverters = {}) {
//    const totalWatt =
//       Object.values(inverters)
//          .reduce((sum, inverter) => {
//             return sum + toNumber(inverter?.AC_Active_Power);
//          }, 0);

//    return round(totalWatt / 1000);
// }

// function getDayGeneration(firstInverters = {}, lastInverters = {}) {
//    let totalDelta = 0;
//    let latestDayTotal = 0;

//    const inverterKeys =
//       new Set([
//          ...Object.keys(firstInverters),
//          ...Object.keys(lastInverters)
//       ]);

//    for (const key of inverterKeys) {
//       const firstTotal =
//          toNumber(firstInverters?.[key]?.kWh_Total_Active);

//       const lastTotal =
//          toNumber(lastInverters?.[key]?.kWh_Total_Active);

//       const dayActive =
//          toNumber(lastInverters?.[key]?.kWh_Day_Active);

//       const diff =
//          lastTotal - firstTotal;

//       if (
//          diff >= 0 &&
//          diff <= MAX_INVERTER_DAILY_GENERATION
//       ) {
//          totalDelta += diff;
//       }

//       latestDayTotal += dayActive;
//    }

//    if (
//       latestDayTotal > 0 &&
//       (
//          totalDelta <= 0 ||
//          totalDelta > latestDayTotal * 3
//       )
//    ) {
//       return latestDayTotal;
//    }

//    return totalDelta;
// }

// function isValidGeneration(value) {
//    return (
//       Number.isFinite(value) &&
//       value >= 0 &&
//       value <= MAX_DAILY_GENERATION
//    );
// }

// // ============================
// // DynamoDB Helpers
// // ============================

// function buildProjection(fields = []) {
//    if (!fields.length) return {};

//    const ExpressionAttributeNames = {};
//    const names = fields.map((field, index) => {
//       const token = `#p${index}`;
//       ExpressionAttributeNames[token] = field;
//       return token;
//    });

//    return {
//       ProjectionExpression:
//          names.join(", "),
//       ExpressionAttributeNames
//    };
// }

// async function queryRows(
//    site,
//    {
//       start,
//       end,
//       fields = [],
//       scanForward = true,
//       limit = 0
//    }
// ) {
//    const key =
//       cacheKey([
//          site.tableName,
//          site.deviceId,
//          start || "latest",
//          end || "",
//          scanForward ? "asc" : "desc",
//          fields.join(","),
//          limit || "all"
//       ]);

//    const cached = getCached(key);
//    if (cached) return cached;

//    const projection =
//       buildProjection(fields);

//    const items = [];
//    let lastKey;

//    do {
//       const isRangeQuery =
//          Boolean(start && end);

//       const command =
//          new QueryCommand({
//             TableName:
//                site.tableName,

//             KeyConditionExpression:
//                isRangeQuery
//                   ? "deviceId = :deviceId AND #ts BETWEEN :start AND :end"
//                   : "deviceId = :deviceId",

//             ExpressionAttributeNames: {
//                ...(isRangeQuery ? { "#ts": "timestamp" } : {}),
//                ...(projection.ExpressionAttributeNames || {})
//             },

//             ExpressionAttributeValues: {
//                ":deviceId": {
//                   S: site.deviceId
//                },
//                ...(isRangeQuery
//                   ? {
//                        ":start": { S: start },
//                        ":end": { S: end }
//                     }
//                   : {})
//             },

//             ProjectionExpression:
//                projection.ProjectionExpression,

//             ScanIndexForward:
//                scanForward,

//             Limit:
//                limit || undefined,

//             ExclusiveStartKey:
//                lastKey
//          });

//       const response =
//          await dynamodb.send(command);

//       items.push(...(response.Items || []));
//       lastKey = response.LastEvaluatedKey;

//    } while (lastKey && (!limit || items.length < limit));

//    const rows =
//       items
//          .slice(0, limit || items.length)
//          .map((item) => unmarshall(item));

//    return setCached(key, rows);
// }

// async function getLatestRecord(site) {
//    const rows =
//       await queryRows(
//          site,
//          {
//             fields: ["timestamp", "inverters"],
//             scanForward: false,
//             limit: 1
//          }
//       );

//    return rows[0] || null;
// }

// async function getFirstRecord(site, range) {
//    const rows =
//       await queryRows(
//          site,
//          {
//             start: range.start,
//             end: range.end,
//             fields: ["timestamp", "inverters"],
//             scanForward: true,
//             limit: 1
//          }
//       );

//    return rows[0] || null;
// }

// async function getLastRecord(site, range) {
//    const rows =
//       await queryRows(
//          site,
//          {
//             start: range.start,
//             end: range.end,
//             fields: ["timestamp", "inverters"],
//             scanForward: false,
//             limit: 1
//          }
//       );

//    return rows[0] || null;
// }

// async function getDayBoundary(site, range) {
//    const [first, last] =
//       await Promise.all([
//          getFirstRecord(site, range),
//          getLastRecord(site, range)
//       ]);

//    return {
//       date:
//          range.date,
//       first,
//       last
//    };
// }

// // ============================
// // Master Live Cards
// // ============================

// exports.getMasterLiveGeneration =
//    async () => {
//       const siteEntries =
//          Object.entries(sites);

//       const cards =
//          await mapWithConcurrency(
//             siteEntries,
//             QUERY_CONCURRENCY,
//             async ([siteId, site]) => {
//                try {
//                   const latest =
//                      await getLatestRecord(site);

//                   if (!latest) {
//                      return {
//                         siteId,
//                         siteName: site.siteName,
//                         timestamp: null,
//                         loggerOnline: false,
//                         liveGenerationKW: 0,
//                         inverterCount: 0
//                      };
//                   }

//                   const inverters =
//                      parseData(latest.inverters);

//                   return {
//                      siteId,
//                      siteName: site.siteName,
//                      timestamp: latest.timestamp,
//                      loggerOnline: true,
//                      liveGenerationKW:
//                         getSolarLiveKW(inverters),
//                      inverterCount:
//                         Object.keys(inverters).length
//                   };

//                } catch (error) {
//                   return {
//                      siteId,
//                      siteName: site.siteName,
//                      timestamp: null,
//                      loggerOnline: false,
//                      liveGenerationKW: 0,
//                      inverterCount: 0,
//                      error: error.message
//                   };
//                }
//             }
//          );

//       const totalLiveGenerationKW =
//          cards.reduce((sum, site) => {
//             return sum + toNumber(site.liveGenerationKW);
//          }, 0);

//       return {
//          success: true,
//          totalLiveGenerationKW:
//             round(totalLiveGenerationKW),
//          cards
//       };
//    };

// // ============================
// // Master Live Generation Graph
// // ============================

// exports.getMasterLiveGenerationGraph =
//    async (date) => {
//       const ranges =
//          getMonthDayRanges(date);

//       const siteEntries =
//          Object.entries(sites);

//       const series =
//          siteEntries.map(([siteId, site]) => ({
//             key: siteId,
//             label: site.siteName
//          }));

//       const siteResults =
//          await mapWithConcurrency(
//             siteEntries,
//             QUERY_CONCURRENCY,
//             async ([siteId, site]) => {
//                try {
//                   const boundaries =
//                      await mapWithConcurrency(
//                         ranges,
//                         QUERY_CONCURRENCY,
//                         (range) =>
//                            getDayBoundary(site, range)
//                      );

//                   const dayMap = {};

//                   for (const boundary of boundaries) {
//                      if (!boundary.first || !boundary.last) {
//                         continue;
//                      }

//                      const firstInverters =
//                         parseData(boundary.first.inverters);

//                      const lastInverters =
//                         parseData(boundary.last.inverters);

//                      let generation =
//                         getDayGeneration(
//                            firstInverters,
//                            lastInverters
//                         );

//                      if (!isValidGeneration(generation)) {
//                         generation = 0;
//                      }

//                      dayMap[boundary.date] = {
//                         firstTimestamp:
//                            boundary.first.timestamp,
//                         lastTimestamp:
//                            boundary.last.timestamp,
//                         generation:
//                            round(generation)
//                      };
//                   }

//                   return {
//                      siteId,
//                      siteName: site.siteName,
//                      dayMap
//                   };

//                } catch (error) {
//                   return {
//                      siteId,
//                      siteName: site.siteName,
//                      dayMap: {},
//                      error: error.message
//                   };
//                }
//             }
//          );

//       const siteWiseData =
//          Object.fromEntries(
//             siteResults.map((item) => [
//                item.siteId,
//                item
//             ])
//          );

//       const dates =
//          ranges.map((range) => range.date);

//       const data =
//          dates.map((day) => {
//             const row = {
//                date: day
//             };

//             for (const [siteId] of siteEntries) {
//                row[siteId] =
//                   round(
//                      siteWiseData?.[siteId]
//                         ?.dayMap?.[day]
//                         ?.generation || 0
//                   );
//             }

//             row.totalGeneration =
//                round(
//                   siteEntries.reduce(
//                      (sum, [siteId]) => {
//                         return sum + toNumber(row[siteId]);
//                      },
//                      0
//                   )
//                );

//             return row;
//          });

//       return {
//          success: true,
//          start:
//             ranges[0]?.start || null,
//          end:
//             ranges[ranges.length - 1]?.end || null,
//          series,
//          data
//       };
//    };



const {
   DynamoDBClient,
   QueryCommand
} = require("@aws-sdk/client-dynamodb");

const {
   unmarshall
} = require("@aws-sdk/util-dynamodb");

const sites =
   require("../constants/sites");

const dynamodb =
   new DynamoDBClient({
      region:
         process.env.AWS_REGION || "ap-south-1"
   });

const MAX_DAILY_GENERATION = 20_000;
const MAX_INVERTER_DAILY_GENERATION = 2_000;
const QUERY_CONCURRENCY = Number(process.env.MASTER_QUERY_CONCURRENCY || 6);
const CACHE_TTL_MS = Number(process.env.MASTER_CACHE_TTL_MS || 45_000);
const CACHE_MAX_ITEMS = Number(process.env.MASTER_CACHE_MAX_ITEMS || 300);

const cache = new Map();

// ============================
// Basic Helpers
// ============================

function parseData(value) {
   if (!value) return {};
   if (typeof value === "object") return value;

   try {
      const parsed = JSON.parse(value);
      return parsed && typeof parsed === "object" ? parsed : {};
   } catch {
      return {};
   }
}

function toNumber(value) {
   const number = Number(value);
   return Number.isFinite(number) ? number : 0;
}

function round(value, digits = 2) {
   return Number(toNumber(value).toFixed(digits));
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
   if (cache.size >= CACHE_MAX_ITEMS) {
      cache.delete(cache.keys().next().value);
   }

   cache.set(key, {
      value,
      expiresAt:
         Date.now() + CACHE_TTL_MS
   });

   return value;
}

function parseDate(date) {
   const selected =
      date ? new Date(`${date}T00:00:00.000Z`) : new Date();

   if (Number.isNaN(selected.getTime())) {
      const error = new Error("Invalid date. Use YYYY-MM-DD.");
      error.statusCode = 400;
      throw error;
   }

   return selected;
}

function getMonthDayRanges(date) {
   const selected = parseDate(date);
   const year = selected.getUTCFullYear();
   const month = selected.getUTCMonth();
   const selectedDay = selected.getUTCDate();

   return Array.from({ length: selectedDay }, (_, index) => {
      const day =
         new Date(Date.UTC(year, month, index + 1));

      const start =
         new Date(
            Date.UTC(
               day.getUTCFullYear(),
               day.getUTCMonth(),
               day.getUTCDate(),
               0,
               0,
               0,
               0
            )
         );

      const end =
         new Date(
            Date.UTC(
               day.getUTCFullYear(),
               day.getUTCMonth(),
               day.getUTCDate(),
               23,
               59,
               59,
               999
            )
         );

      return {
         date:
            start.toISOString().slice(0, 10),
         start:
            start.toISOString(),
         end:
            end.toISOString()
      };
   });
}

async function mapWithConcurrency(items, limit, mapper) {
   const results = new Array(items.length);
   let cursor = 0;

   async function worker() {
      while (cursor < items.length) {
         const current = cursor;
         cursor += 1;
         results[current] =
            await mapper(items[current], current);
      }
   }

   await Promise.all(
      Array.from(
         { length: Math.min(limit, items.length) },
         worker
      )
   );

   return results;
}

// ============================
// Metric Helpers
// ============================

function getSolarLiveKW(inverters = {}) {
   const totalWatt =
      Object.values(inverters)
         .reduce((sum, inverter) => {
            return sum + toNumber(inverter?.AC_Active_Power);
         }, 0);

   return round(totalWatt / 1000);
}

function getDayGeneration(firstInverters = {}, lastInverters = {}) {
   let totalDelta = 0;
   let latestDayTotal = 0;

   const inverterKeys =
      new Set([
         ...Object.keys(firstInverters),
         ...Object.keys(lastInverters)
      ]);

   for (const key of inverterKeys) {
      const firstTotal =
         toNumber(firstInverters?.[key]?.kWh_Total_Active);

      const lastTotal =
         toNumber(lastInverters?.[key]?.kWh_Total_Active);

      const dayActive =
         toNumber(lastInverters?.[key]?.kWh_Day_Active);

      const diff =
         lastTotal - firstTotal;

      if (
         diff >= 0 &&
         diff <= MAX_INVERTER_DAILY_GENERATION
      ) {
         totalDelta += diff;
      }

      latestDayTotal += dayActive;
   }

   if (
      latestDayTotal > 0 &&
      (
         totalDelta <= 0 ||
         totalDelta > latestDayTotal * 3
      )
   ) {
      return latestDayTotal;
   }

   return totalDelta;
}

function isValidGeneration(value) {
   return (
      Number.isFinite(value) &&
      value >= 0 &&
      value <= MAX_DAILY_GENERATION
   );
}

// ============================
// DynamoDB Helpers
// ============================

function buildProjection(fields = []) {
   if (!fields.length) return {};

   const ExpressionAttributeNames = {};
   const names = fields.map((field, index) => {
      const token = `#p${index}`;
      ExpressionAttributeNames[token] = field;
      return token;
   });

   return {
      ProjectionExpression:
         names.join(", "),
      ExpressionAttributeNames
   };
}

async function queryRows(
   site,
   {
      start,
      end,
      fields = [],
      scanForward = true,
      limit = 0
   }
) {
   const key =
      cacheKey([
         site.tableName,
         site.deviceId,
         start || "latest",
         end || "",
         scanForward ? "asc" : "desc",
         fields.join(","),
         limit || "all"
      ]);

   const shouldCache = Boolean(limit);
   const cached = shouldCache ? getCached(key) : null;
   if (cached) return cached;

   const projection =
      buildProjection(fields);

   const items = [];
   let lastKey;

   do {
      const isRangeQuery =
         Boolean(start && end);

      const command =
         new QueryCommand({
            TableName:
               site.tableName,

            KeyConditionExpression:
               isRangeQuery
                  ? "deviceId = :deviceId AND #ts BETWEEN :start AND :end"
                  : "deviceId = :deviceId",

            ExpressionAttributeNames: {
               ...(isRangeQuery ? { "#ts": "timestamp" } : {}),
               ...(projection.ExpressionAttributeNames || {})
            },

            ExpressionAttributeValues: {
               ":deviceId": {
                  S: site.deviceId
               },
               ...(isRangeQuery
                  ? {
                       ":start": { S: start },
                       ":end": { S: end }
                    }
                  : {})
            },

            ProjectionExpression:
               projection.ProjectionExpression,

            ScanIndexForward:
               scanForward,

            Limit:
               limit || undefined,

            ExclusiveStartKey:
               lastKey
         });

      const response =
         await dynamodb.send(command);

      items.push(...(response.Items || []));
      lastKey = response.LastEvaluatedKey;

   } while (lastKey && (!limit || items.length < limit));

   const rows =
      items
         .slice(0, limit || items.length)
         .map((item) => unmarshall(item));

   return shouldCache ? setCached(key, rows) : rows;
}

async function getLatestRecord(site) {
   const rows =
      await queryRows(
         site,
         {
            fields: ["timestamp", "inverters"],
            scanForward: false,
            limit: 1
         }
      );

   return rows[0] || null;
}

async function getFirstRecord(site, range) {
   const rows =
      await queryRows(
         site,
         {
            start: range.start,
            end: range.end,
            fields: ["timestamp", "inverters"],
            scanForward: true,
            limit: 1
         }
      );

   return rows[0] || null;
}

async function getLastRecord(site, range) {
   const rows =
      await queryRows(
         site,
         {
            start: range.start,
            end: range.end,
            fields: ["timestamp", "inverters"],
            scanForward: false,
            limit: 1
         }
      );

   return rows[0] || null;
}

async function getDayBoundary(site, range) {
   const [first, last] =
      await Promise.all([
         getFirstRecord(site, range),
         getLastRecord(site, range)
      ]);

   return {
      date:
         range.date,
      first,
      last
   };
}

// ============================
// Master Live Cards
// ============================

exports.getMasterLiveGeneration =
   async () => {
      const siteEntries =
         Object.entries(sites);

      const cards =
         await mapWithConcurrency(
            siteEntries,
            QUERY_CONCURRENCY,
            async ([siteId, site]) => {
               try {
                  const latest =
                     await getLatestRecord(site);

                  if (!latest) {
                     return {
                        siteId,
                        siteName: site.siteName,
                        timestamp: null,
                        loggerOnline: false,
                        liveGenerationKW: 0,
                        inverterCount: 0
                     };
                  }

                  const inverters =
                     parseData(latest.inverters);

                  return {
                     siteId,
                     siteName: site.siteName,
                     timestamp: latest.timestamp,
                     loggerOnline: true,
                     liveGenerationKW:
                        getSolarLiveKW(inverters),
                     inverterCount:
                        Object.keys(inverters).length
                  };

               } catch (error) {
                  return {
                     siteId,
                     siteName: site.siteName,
                     timestamp: null,
                     loggerOnline: false,
                     liveGenerationKW: 0,
                     inverterCount: 0,
                     error: error.message
                  };
               }
            }
         );

      const totalLiveGenerationKW =
         cards.reduce((sum, site) => {
            return sum + toNumber(site.liveGenerationKW);
         }, 0);

      return {
         success: true,
         totalLiveGenerationKW:
            round(totalLiveGenerationKW),
         cards
      };
   };

// ============================
// Master Live Generation Graph
// ============================

exports.getMasterLiveGenerationGraph =
   async (date) => {
      const ranges =
         getMonthDayRanges(date);

      const siteEntries =
         Object.entries(sites);

      const series =
         siteEntries.map(([siteId, site]) => ({
            key: siteId,
            label: site.siteName
         }));

      const siteResults =
         await mapWithConcurrency(
            siteEntries,
            QUERY_CONCURRENCY,
            async ([siteId, site]) => {
               try {
                  const boundaries =
                     await mapWithConcurrency(
                        ranges,
                        QUERY_CONCURRENCY,
                        (range) =>
                           getDayBoundary(site, range)
                     );

                  const dayMap = {};

                  for (const boundary of boundaries) {
                     if (!boundary.first || !boundary.last) {
                        continue;
                     }

                     const firstInverters =
                        parseData(boundary.first.inverters);

                     const lastInverters =
                        parseData(boundary.last.inverters);

                     let generation =
                        getDayGeneration(
                           firstInverters,
                           lastInverters
                        );

                     if (!isValidGeneration(generation)) {
                        generation = 0;
                     }

                     dayMap[boundary.date] = {
                        firstTimestamp:
                           boundary.first.timestamp,
                        lastTimestamp:
                           boundary.last.timestamp,
                        generation:
                           round(generation)
                     };
                  }

                  return {
                     siteId,
                     siteName: site.siteName,
                     dayMap
                  };

               } catch (error) {
                  return {
                     siteId,
                     siteName: site.siteName,
                     dayMap: {},
                     error: error.message
                  };
               }
            }
         );

      const siteWiseData =
         Object.fromEntries(
            siteResults.map((item) => [
               item.siteId,
               item
            ])
         );

      const dates =
         ranges.map((range) => range.date);

      const data =
         dates.map((day) => {
            const row = {
               date: day
            };

            for (const [siteId] of siteEntries) {
               row[siteId] =
                  round(
                     siteWiseData?.[siteId]
                        ?.dayMap?.[day]
                        ?.generation || 0
                  );
            }

            row.totalGeneration =
               round(
                  siteEntries.reduce(
                     (sum, [siteId]) => {
                        return sum + toNumber(row[siteId]);
                     },
                     0
                  )
               );

            return row;
         });

      return {
         success: true,
         start:
            ranges[0]?.start || null,
         end:
            ranges[ranges.length - 1]?.end || null,
         series,
         data
      };
   };



// =================================== 1 api's

// const dynamoDB = require("../aws/dynamodb");

// const {
//    QueryCommand
// } = require("@aws-sdk/lib-dynamodb");

// const sites =
// require("../constants/sites");

// const masterSites =
// require("../constants/masterSites");

// function parseData(data) {
//    if (!data) return {};

//    if (typeof data === "object") {
//       return data;
//    }

//    try {
//       return JSON.parse(data);
//    } catch {
//       return {};
//    }
// }

// async function getLatestRow(siteId) {
//    const site = sites[siteId];

//    if (!site) {
//       return null;
//    }

//    const result =
//       await dynamoDB.send(
//          new QueryCommand({
//             TableName: site.tableName,

//             KeyConditionExpression:
//                "deviceId = :deviceId AND #ts >= :start",

//             ExpressionAttributeNames: {
//                "#ts": "timestamp"
//             },

//             ExpressionAttributeValues: {
//                ":deviceId": site.deviceId,
//                ":start": "2020-01-01T00:00:00.000Z"
//             },

//             ScanIndexForward: false,
//             Limit: 1
//          })
//       );

//    if (!result.Items || !result.Items.length) {
//       return null;
//    }

//    return result.Items[0];
// }

// function getSolarLiveKW(inverters = {}) {
//    return Object.values(inverters)
//       .reduce((sum, inv) => {
//          return sum +
//             Number(inv?.AC_Active_Power || 0) / 1000;
//       }, 0);
// }

// function getMeterByGrid(meters = {}) {
//    const entries =
//       Object.entries(meters);

//    const grid =
//       entries.find(([key]) =>
//          key.toLowerCase().includes("grid")
//       );

//    if (grid) return grid[1];

//    const meter1 =
//       meters?.meter1;

//    return meter1 || {};
// }

// function getRsebSupplyKW(meter = {}) {
//    return Math.abs(
//       Number(meter?.AC_Active_Power || 0) / 1000
//    );
// }

// function getKVAR(meter = {}) {
//    return Math.abs(
//       Number(meter?.AC_Reactive_Power || 0) / 1000
//    );
// }

// function getKVA(meter = {}) {
//    return Math.abs(
//       Number(meter?.AC_Apparent_Power || 0) / 1000
//    );
// }

// function getSupplyVoltageKV(meter = {}) {
//    const voltages = [
//       Number(meter?.AC_Voltage_AN || 0),
//       Number(meter?.AC_Voltage_BN || 0),
//       Number(meter?.AC_Voltage_CN || 0)
//    ].filter(v => v > 0);

//    if (!voltages.length) return 0;

//    const avg =
//       voltages.reduce((a, b) => a + b, 0) /
//       voltages.length;

//    return avg / 1000;
// }

// function getLineCurrentAmp(meter = {}) {
//    const currents = [
//       Number(meter?.AC_Current_A || 0),
//       Number(meter?.AC_Current_B || 0),
//       Number(meter?.AC_Current_C || 0)
//    ].filter(v => v > 0);

//    if (!currents.length) return 0;

//    return currents.reduce((a, b) => a + b, 0) /
//       currents.length;
// }

// function getPowerFactor(meter = {}) {
//    return Number(meter?.AC_PF || meter?.Power_Factor || 0);
// }

// exports.getMasterLive = async () => {
//    try {
//       let havellsSolarPlantLive = 0;
//       let solarEdgePlantLive = 0;
//       let latestTimestamp = null;

//       for (const siteId of masterSites.havellsSolarSites) {
//          const row = await getLatestRow(siteId);

//          if (!row) continue;

//          const inverters =
//             parseData(row.inverters);

//          havellsSolarPlantLive +=
//             getSolarLiveKW(inverters);

//          if (
//             !latestTimestamp ||
//             new Date(row.timestamp) > new Date(latestTimestamp)
//          ) {
//             latestTimestamp = row.timestamp;
//          }
//       }

//       for (const siteId of masterSites.solarEdgeSites) {
//          const row = await getLatestRow(siteId);

//          if (!row) continue;

//          const inverters =
//             parseData(row.inverters);

//          solarEdgePlantLive +=
//             getSolarLiveKW(inverters);
//       }

//       const rsebRow =
//          await getLatestRow(masterSites.rsebSite);

//       const rsebMeters =
//          parseData(rsebRow?.meters);

//       const rsebMeter =
//          getMeterByGrid(rsebMeters);

//       const rsebSupplyLive =
//          getRsebSupplyKW(rsebMeter);

//       const rsebIncomerKW =
//          rsebSupplyLive;

//       const rsebIncomerKVAR =
//          getKVAR(rsebMeter);

//       const rsebIncomerKVA =
//          getKVA(rsebMeter);

//       const supplyVoltageKV =
//          getSupplyVoltageKV(rsebMeter);

//       const lineCurrentAmp =
//          getLineCurrentAmp(rsebMeter);

//       const powerFactor =
//          getPowerFactor(rsebMeter);

//       const siteLoadLive =
//          rsebSupplyLive +
//          havellsSolarPlantLive +
//          solarEdgePlantLive;

//       return {
//          success: true,

//          lastUpdate:
//             latestTimestamp || rsebRow?.timestamp || null,

//          cards: {
//             rsebSupplyLive:
//                Number(rsebSupplyLive.toFixed(2)),

//             havellsSolarPlantLive:
//                Number(havellsSolarPlantLive.toFixed(2)),

//             solarEdgePlantLive:
//                Number(solarEdgePlantLive.toFixed(2)),

//             siteLoadLive:
//                Number(siteLoadLive.toFixed(2)),

//             rsebIncomerKW:
//                Number(rsebIncomerKW.toFixed(2)),

//             rsebIncomerKVAR:
//                Number(rsebIncomerKVAR.toFixed(2)),

//             rsebIncomerKVA:
//                Number(rsebIncomerKVA.toFixed(2)),

//             supplyVoltageKV:
//                Number(supplyVoltageKV.toFixed(2)),

//             lineCurrentAmp:
//                Number(lineCurrentAmp.toFixed(2)),

//             powerFactor:
//                Number(powerFactor.toFixed(2))
//          }
//       };

//    } catch (err) {
//       console.log("MASTER LIVE ERROR:", err);

//       return {
//          success: false,
//          message: err.message
//       };
//    }
// };