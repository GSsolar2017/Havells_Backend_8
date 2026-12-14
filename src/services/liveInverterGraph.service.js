const { QueryCommand } = require("@aws-sdk/lib-dynamodb");
const dynamoDB = require("../aws/dynamodb");
const sites = require("../constants/sites");

const MAX_GRAPH_POINTS = 180;

function toNumber(value) {
   const number = Number(value);
   return Number.isFinite(number) ? number : 0;
}

function round(value, digits = 2) {
   return Number(toNumber(value).toFixed(digits));
}

function parseData(data) {
   if (!data) return {};

   if (typeof data === "string") {
      try {
         return JSON.parse(data);
      } catch {
         return {};
      }
   }

   if (typeof data === "object") {
      return data;
   }

   return {};
}

function getDayRange(date) {
   const selectedDate =
      date || new Date().toISOString().slice(0, 10);

   return {
      start: `${selectedDate}T00:00:00.000Z`,
      end: `${selectedDate}T23:59:59.999Z`
   };
}

function formatTime(timestamp) {
   if (!timestamp) return "";

   const date = new Date(timestamp);

   if (Number.isNaN(date.getTime())) {
      return "";
   }

   return `${String(date.getUTCHours()).padStart(2, "0")}:${String(
      date.getUTCMinutes()
   ).padStart(2, "0")}`;
}

function filterGraphRows(rows) {
   if (!rows.length) return [];

   const step = Math.max(
      1,
      Math.ceil(rows.length / MAX_GRAPH_POINTS)
   );

   return rows.filter((_, index) => index % step === 0);
}

async function getRows(site, start, end) {
   const rows = [];
   let lastKey;

   do {
      const result = await dynamoDB.send(
         new QueryCommand({
            TableName: site.tableName,

            KeyConditionExpression:
               "deviceId = :deviceId AND #ts BETWEEN :start AND :end",

            ExpressionAttributeNames: {
               "#ts": "timestamp"
            },

            ExpressionAttributeValues: {
               ":deviceId": site.deviceId,
               ":start": start,
               ":end": end
            },

            ProjectionExpression: "#ts, inverters",

            ScanIndexForward: true,

            ExclusiveStartKey: lastKey
         })
      );

      rows.push(...(result.Items || []));
      lastKey = result.LastEvaluatedKey;
   } while (lastKey);

   return rows.sort(
      (a, b) => new Date(a.timestamp) - new Date(b.timestamp)
   );
}

function getInverterPowerKW(inverter) {
   return round(toNumber(inverter?.AC_Active_Power) / 1000);
}

exports.getInverterLiveGraph = async (siteId, date) => {
   const site = sites[siteId?.trim()];

   if (!site) {
      return {
         success: false,
         message: "Invalid siteId"
      };
   }

   const { start, end } = getDayRange(date);

   const rows = await getRows(site, start, end);
   const filteredRows = filterGraphRows(rows);

   const labels = filteredRows.map((row) =>
      formatTime(row.timestamp)
   );

   const inverterMap = {};

   filteredRows.forEach((row, rowIndex) => {
      const inverters = parseData(row.inverters);

      Object.keys(inverterMap).forEach((key) => {
         if (!inverters[key]) {
            inverterMap[key].push(null);
         }
      });

      Object.entries(inverters).forEach(([key, inverter]) => {
         if (!inverterMap[key]) {
            inverterMap[key] = Array(rowIndex).fill(null);
         }

         inverterMap[key].push(getInverterPowerKW(inverter));
      });
   });

   Object.keys(inverterMap).forEach((key) => {
      while (inverterMap[key].length < labels.length) {
         inverterMap[key].push(null);
      }
   });

   const colors = [
      "#2563eb",
      "#16a34a",
      "#f97316",
      "#dc2626",
      "#7c3aed",
      "#0891b2",
      "#db2777",
      "#65a30d",
      "#9333ea"
   ];

   const datasets = Object.keys(inverterMap)
      .sort((a, b) => {
         const left = Number(String(a).match(/\d+/)?.[0] || 0);
         const right = Number(String(b).match(/\d+/)?.[0] || 0);
         return left - right;
      })
      .map((key, index) => ({
         label: key,
         data: inverterMap[key],
         borderColor: colors[index % colors.length],
         backgroundColor: `${colors[index % colors.length]}33`,
         fill: false,
         tension: 0.3
      }));

   return {
      success: true,
      siteName: site.siteName,
      date,
      labels,
      datasets
   };
};