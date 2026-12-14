// 16/06/2026
// const dynamoDB = require("../aws/dynamodb");

// const {
//    QueryCommand
// } = require("@aws-sdk/lib-dynamodb");

// const sites =
//    require("../constants/sites.js");

// // ============================
// // HELPERS
// // ============================

// function getGridMeters(meters = {}) {

//    return Object.entries(meters)
//       .filter(([key]) =>
//          key.toLowerCase().includes("grid")
//       );

// }

// function getDGMeters(meters = {}) {

//    return Object.entries(meters)
//       .filter(([key]) =>
//          key.toLowerCase().includes("dg")
//       );

// }

// function getTotalGridImport(meters = {}) {

//    return getGridMeters(meters)
//       .reduce((sum, [_, meter]) => {

//          return (
//             sum +
//             Number(
//                meter?.kWh_Total_Import || 0
//             )
//          );

//       }, 0);

// }

// function getTotalGridExport(meters = {}) {

//    return getGridMeters(meters)
//       .reduce((sum, [_, meter]) => {

//          return (
//             sum +
//             Number(
//                meter?.kWh_Total_Export || 0
//             )
//          );

//       }, 0);

// }

// function getTotalDGImport(meters = {}) {

//    return getDGMeters(meters)
//       .reduce((sum, [_, meter]) => {

//          return (
//             sum +
//             Number(
//                meter?.kWh_Total_Import || 0
//             )
//          );

//       }, 0);

// }

// function getTotalInverterEnergy(inverters = {}) {

//    return Object.values(inverters)
//       .reduce((sum, inverter) => {

//          return (
//             sum +
//             Number(
//                inverter?.kWh_Total_Active || 0
//             )
//          );

//       }, 0);

// }

// // ============================
// // MONTHLY GENERATION
// // ============================

// exports.getMonthlyGeneration =
// async (siteId) => {

//    const site = sites[siteId];

//    if (!site) {

//       return {
//          success: false,
//          message: "Invalid Site"
//       };

//    }

//    try {

//       const now = new Date();

//       const startOfMonthUTC =
//          new Date(

//             Date.UTC(
//                now.getUTCFullYear(),
//                now.getUTCMonth(),
//                1,
//                0,
//                0,
//                0
//             )

//          ).toISOString();

//       // =====================
//       // MONTH START RECORD
//       // =====================

//       const startResult =
//          await dynamoDB.send(
//             new QueryCommand({

//                TableName:
//                   site.tableName,

//                KeyConditionExpression:
//                   "deviceId = :deviceId AND #ts >= :start",

//                ExpressionAttributeNames: {
//                   "#ts": "timestamp"
//                },

//                ExpressionAttributeValues: {

//                   ":deviceId":
//                      site.deviceId,

//                   ":start":
//                      startOfMonthUTC

//                },

//                ScanIndexForward: true,

//                Limit: 1

//             })
//          );

//       if (
//          !startResult.Items ||
//          !startResult.Items.length
//       ) {

//          return {
//             success: false,
//             message:
//                "Month start data not found"
//          };

//       }

//       // =====================
//       // LATEST RECORD
//       // =====================

//       const latestResult =
//          await dynamoDB.send(
//             new QueryCommand({

//                TableName:
//                   site.tableName,

//                KeyConditionExpression:
//                   "deviceId = :deviceId",

//                ExpressionAttributeValues: {

//                   ":deviceId":
//                      site.deviceId

//                },

//                ScanIndexForward: false,

//                Limit: 1

//             })
//          );

//       if (
//          !latestResult.Items ||
//          !latestResult.Items.length
//       ) {

//          return {
//             success: false,
//             message:
//                "Latest data not found"
//          };

//       }

//       const start =
//          latestResult.Items.length
//             ? startResult.Items[0]
//             : {};

//       const current =
//          latestResult.Items[0];

//       // =====================
//       // PARSE INVERTERS
//       // =====================

//       const startInverters =
//          typeof start.inverters === "string"
//             ? JSON.parse(
//                  start.inverters
//               )
//             : start.inverters || {};

//       const currentInverters =
//          typeof current.inverters === "string"
//             ? JSON.parse(
//                  current.inverters
//               )
//             : current.inverters || {};

//       // =====================
//       // PARSE METERS
//       // =====================

//       const startMeters =
//          typeof start.meters === "string"
//             ? JSON.parse(
//                  start.meters
//               )
//             : start.meters || {};

//       const currentMeters =
//          typeof current.meters === "string"
//             ? JSON.parse(
//                  current.meters
//               )
//             : current.meters || {};

//       // =====================
//       // SOLAR GENERATION
//       // =====================

//       const startSolar =
//          getTotalInverterEnergy(
//             startInverters
//          );

//       const currentSolar =
//          getTotalInverterEnergy(
//             currentInverters
//          );

//       const monthlySolarGeneration =
//          Math.max(
//             0,
//             currentSolar -
//             startSolar
//          );

//       // =====================
//       // GRID
//       // =====================

//       const monthlyGridImport =
//          Math.max(
//             0,
//             getTotalGridImport(
//                currentMeters
//             ) -
//             getTotalGridImport(
//                startMeters
//             )
//          );

//       const monthlyGridExport =
//          Math.max(
//             0,
//             getTotalGridExport(
//                currentMeters
//             ) -
//             getTotalGridExport(
//                startMeters
//             )
//          );

//       // =====================
//       // DG
//       // =====================

//       const monthlyDGGeneration =
//          Math.max(
//             0,
//             getTotalDGImport(
//                currentMeters
//             ) -
//             getTotalDGImport(
//                startMeters
//             )
//          );

//       return {

//          success: true,

//          siteName:
//             site.siteName,

//          monthStartTimestamp:
//             start.timestamp,

//          currentTimestamp:
//             current.timestamp,

//          cards: {

//             monthlySolarGeneration:
//                Number(
//                   monthlySolarGeneration.toFixed(2)
//                ),

//             monthlyGridImport:
//                Number(
//                   monthlyGridImport.toFixed(2)
//                ),

//             monthlyGridExport:
//                Number(
//                   monthlyGridExport.toFixed(2)
//                ),

//             monthlyDGGeneration:
//                Number(
//                   monthlyDGGeneration.toFixed(2)
//                )

//          }

//       };

//    }

//    catch (err) {

//       console.log(
//          "MONTHLY SERVICE ERROR:",
//          err
//       );

//       return {

//          success: false,

//          message:
//             err.message

//       };

//    }

// };

const dynamoDB = require("../aws/dynamodb");

const { QueryCommand } = require("@aws-sdk/lib-dynamodb");

const sites = require("../constants/sites.js");

// ============================
// COMMON HELPERS
// ============================

function parseData(data) {
   if (!data) return {};

   if (typeof data === "string") {
      try {
         return JSON.parse(data);
      } catch {
         return {};
      }
   }

   return data || {};
}

function toNumber(value) {
   return Number(value || 0);
}

function round(value) {
   return Number(toNumber(value).toFixed(2));
}

function getMetersByType(meters = {}, type) {
   return Object.entries(meters).filter(([key]) =>
      key.toLowerCase().includes(type)
   );
}

function sumMeters(meters = {}, type, field) {
   return getMetersByType(meters, type).reduce((sum, [, meter]) => {
      return sum + toNumber(meter?.[field]);
   }, 0);
}

function sumInverters(inverters = {}, field) {
   return Object.values(inverters).reduce((sum, inverter) => {
      return sum + toNumber(inverter?.[field]);
   }, 0);
}

function getMonthStartUTC(date = new Date()) {
   return new Date(
      Date.UTC(
         date.getUTCFullYear(),
         date.getUTCMonth(),
         1,
         0,
         0,
         0
      )
   ).toISOString();
}

// ============================
// DYNAMODB HELPERS
// ============================

async function getMonthStartRow(site, startOfMonthUTC) {
   const result = await dynamoDB.send(
      new QueryCommand({
         TableName: site.tableName,

         KeyConditionExpression:
            "deviceId = :deviceId AND #ts >= :start",

         ExpressionAttributeNames: {
            "#ts": "timestamp"
         },

         ExpressionAttributeValues: {
            ":deviceId": site.deviceId,
            ":start": startOfMonthUTC
         },

         ScanIndexForward: true,
         Limit: 1
      })
   );

   return result.Items?.[0] || null;
}

async function getLatestRow(site) {
   const result = await dynamoDB.send(
      new QueryCommand({
         TableName: site.tableName,

         KeyConditionExpression: "deviceId = :deviceId",

         ExpressionAttributeValues: {
            ":deviceId": site.deviceId
         },

         ScanIndexForward: false,
         Limit: 1
      })
   );

   return result.Items?.[0] || null;
}

// ============================
// MONTHLY GENERATION
// ============================

// exports.getMonthlyGeneration = async (siteId) => {
//    const site = sites[siteId];

//    if (!site) {
//       return {
//          success: false,
//          message: "Invalid Site"
//       };
//    }

//    try {
//       const startOfMonthUTC = getMonthStartUTC();

//       const [startRow, currentRow] = await Promise.all([
//          getMonthStartRow(site, startOfMonthUTC),
//          getLatestRow(site)
//       ]);

//       if (!startRow) {
//          return {
//             success: false,
//             message: "Month start data not found"
//          };
//       }

//       if (!currentRow) {
//          return {
//             success: false,
//             message: "Latest data not found"
//          };
//       }

//       const startInverters = parseData(startRow.inverters);
//       const currentInverters = parseData(currentRow.inverters);

//       const startMeters = parseData(startRow.meters);
//       const currentMeters = parseData(currentRow.meters);

//       const startSolar =
//          sumInverters(startInverters, "kWh_Total_Active");

//       const currentSolar =
//          sumInverters(currentInverters, "kWh_Total_Active");

//       const monthlySolarGeneration =
//          Math.max(0, currentSolar - startSolar);

//       const monthlyGridImport =
//          Math.max(
//             0,
//             sumMeters(currentMeters, "grid", "kWh_Total_Import") -
//             sumMeters(startMeters, "grid", "kWh_Total_Import")
//          );

//       const monthlyGridExport =
//          Math.max(
//             0,
//             sumMeters(currentMeters, "grid", "kWh_Total_Export") -
//             sumMeters(startMeters, "grid", "kWh_Total_Export")
//          );

//       const monthlyDGGeneration =
//          Math.max(
//             0,
//             sumMeters(currentMeters, "dg", "kWh_Total_Import") -
//             sumMeters(startMeters, "dg", "kWh_Total_Import")
//          );

//       return {
//          success: true,
//          siteName: site.siteName,

//          monthStartTimestamp: startRow.timestamp,
//          currentTimestamp: currentRow.timestamp,

//          cards: {
//             monthlySolarGeneration: round(monthlySolarGeneration),
//             monthlyGridImport: round(monthlyGridImport),
//             monthlyGridExport: round(monthlyGridExport),
//             monthlyDGGeneration: round(monthlyDGGeneration)
//          }
//       };

//    } catch (err) {
//       console.log("MONTHLY SERVICE ERROR:", err);

//       return {
//          success: false,
//          message: err.message
//       };
//    }
// };

exports.getMonthlyGeneration = async (siteId) => {
   const site = sites[siteId];

   if (!site) {
      return {
         success: false,
         message: "Invalid Site"
      };
   }

   try {
      const currentRow = await getLatestRow(site);

      if (!currentRow) {
         return {
            success: false,
            message: "Latest data not found"
         };
      }

      const currentTimestamp = currentRow.timestamp;

      if (!currentTimestamp) {
         return {
            success: false,
            message: "Latest row timestamp not found"
         };
      }

      const startOfMonthUTC = getMonthStartUTC(
         new Date(currentTimestamp)
      );

      const startRow = await getMonthStartRow(
         site,
         startOfMonthUTC
      );

      if (!startRow) {
         return {
            success: false,
            message: `Month start data not found from ${startOfMonthUTC}`
         };
      }

      const startInverters = parseData(startRow.inverters);
      const currentInverters = parseData(currentRow.inverters);

      const startMeters = parseData(startRow.meters);
      const currentMeters = parseData(currentRow.meters);

      const startSolar = sumInverters(
         startInverters,
         "kWh_Total_Active"
      );

      const currentSolar = sumInverters(
         currentInverters,
         "kWh_Total_Active"
      );

      const monthlySolarGeneration =
         Math.max(0, currentSolar - startSolar);

      const monthlyGridImport =
         Math.max(
            0,
            sumMeters(currentMeters, "grid", "kWh_Total_Import") -
            sumMeters(startMeters, "grid", "kWh_Total_Import")
         );

      const monthlyGridExport =
         Math.max(
            0,
            sumMeters(currentMeters, "grid", "kWh_Total_Export") -
            sumMeters(startMeters, "grid", "kWh_Total_Export")
         );

      const monthlyDGGeneration =
         Math.max(
            0,
            sumMeters(currentMeters, "dg", "kWh_Total_Import") -
            sumMeters(startMeters, "dg", "kWh_Total_Import")
         );

      return {
         success: true,
         siteName: site.siteName,
         monthStartTimestamp: startRow.timestamp,
         currentTimestamp: currentRow.timestamp,

         cards: {
            monthlySolarGeneration: round(monthlySolarGeneration),
            monthlyGridImport: round(monthlyGridImport),
            monthlyGridExport: round(monthlyGridExport),
            monthlyDGGeneration: round(monthlyDGGeneration)
         }
      };

   } catch (err) {
      console.log("MONTHLY SERVICE ERROR:", err);

      return {
         success: false,
         message: err.message
      };
   }
};