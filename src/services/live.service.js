// const dynamoDB = require("../aws/dynamodb");

// const {
//    QueryCommand
// } = require("@aws-sdk/lib-dynamodb");

// const sites =
//    require("../constants/sites");


// //    if (!meters) return 0;

// //    let total = 0;

// //    Object.values(meters).forEach(

// //       meter => {

// //          total += Number(
// //             meter?.AC_Active_Power || 0
// //          );

// //       }

// //    );

// //    return total;

// // }  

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

// function getTotalGridPower(meters = {}) {

//    return getGridMeters(meters)
//       .reduce((sum, [_, meter]) => {

//          return (
//             sum +
//             Number(
//                meter?.AC_Active_Power || 0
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

// function getTotalDGPower(meters = {}) {

//    return getDGMeters(meters)
//       .reduce((sum, [_, meter]) => {

//          return (
//             sum +
//             Number(
//                meter?.AC_Active_Power || 0
//             )
//          );

//       }, 0);

// }

// function getTotalMeterPower(meters = {}) {

//    return Object.values(meters)
//       .reduce((sum, meter) => {

//          return (
//             sum +
//             Number(
//                meter?.AC_Active_Power || 0
//             )
//          );

//       }, 0);

// }

// exports.getLiveData = async (siteId) => {

//    const site = sites[siteId];

//    if (!site) {

//       return {

//          success: false,

//          message: "Invalid Site"

//       };

//    }

//    try {

//       const params = {

//          TableName:
//             site.tableName,

//          KeyConditionExpression:
//             "deviceId = :deviceId AND #ts >= :start",

//          ExpressionAttributeNames: {

//             "#ts":
//                "timestamp"

//          },

//          ExpressionAttributeValues: {

//             ":deviceId":
//                site.deviceId,

//             ":start":
//                "2020-01-01T00:00:00.000Z"

//          },

//          ScanIndexForward:
//             false,

//          Limit: 1

//       };

//       const result =
//          await dynamoDB.send(
//             new QueryCommand(
//                params
//             )
//          );

//       if (
//          !result.Items ||
//          !result.Items.length
//       ) {

//          return {

//             success: true,

//             loggerOnline: false,

//             siteName:
//                site.siteName,

//             timestamp: null,

//             cards: {

//                lifetime: 0,

//                solarPlantLive: 0,

//                plantLoad: 0,

//                solarGenerationToday: 0,

//                inverterCount: 0,

//                meterCount: 0,

//                rsebImport: 0,

//                rsebExport: 0,

//                dgGenerationToday: 0,

//                dgLive: 0,
               
//                dg1Status: "OFFLINE",

//                dg2Status: "OFFLINE",

//                dg3Status: "OFFLINE",

//             },

//             inverters: {},

//             meters: {},

//             alerts: [
//                "Logger Offline"
//             ]

//          };

//       }

//       const raw =
//          result.Items[0];

//       // const now = new Date();

//       // const startOfDay = new Date(
//       //    now.getFullYear(),
//       //    now.getMonth(),
//       //    now.getDate(),
//       //    0,
//       //    0,
//       //    0
//       // ).toISOString();

//       const payloadDate =
//    new Date(raw.timestamp);

// const startOfDay =
//    new Date(
//       payloadDate.getUTCFullYear(),
//       payloadDate.getUTCMonth(),
//       payloadDate.getUTCDate(),
//       0,
//       0,
//       0
//    ).toISOString();


//       const midnightParams = {

//             TableName:
//                site.tableName,

//             KeyConditionExpression:
//                "deviceId = :deviceId AND #ts >= :start",

//             ExpressionAttributeNames: {

//                "#ts":
//                   "timestamp"

//             },

//             ExpressionAttributeValues: {

//                ":deviceId":
//                   site.deviceId,

//                ":start":
//                   startOfDay

//             },

//             ScanIndexForward:
//                true,

//             Limit: 1

//       };

//       const midnightResult =
//          await dynamoDB.send(
//                new QueryCommand(
//                   midnightParams
//                )
//       );

//       let inverterData = {};

//       try {

//          inverterData =
//             typeof raw.inverters === "string"
//                ? JSON.parse(
//                     raw.inverters
//                  )
//                : raw.inverters || {};

//       }

//       catch (err) {

//          console.log(
//             "Inverter Parse Error:",
//             err.message
//          );

//       }

//       // =========================
//       // PARSE MIDNIGHT INVERTERS
//       // =========================

//       let midnightInverterData = {};

//       try {

//          if (
//             midnightResult.Items &&
//             midnightResult.Items.length
//          ) {

//             midnightInverterData =
//                typeof midnightResult.Items[0].inverters === 'string'
//                   ? JSON.parse(
//                        midnightResult.Items[0].inverters
//                     )
//                   : midnightResult.Items[0].inverters || {};

//          }

//       } catch (err) {

//          console.log(
//             'Midnight Inverter Parse Error:',
//             err.message
//          );

//          midnightInverterData = {};

//       }


//       // =========================
//       // PARSE CURRENT METERS
//       // =========================
//       let meterData = {};

//       try {

//          meterData =
//             typeof raw.meters === "string"
//                ? JSON.parse(
//                     raw.meters
//                  )
//                : raw.meters || {};

//       }

//       catch (err) {

//          console.log(
//             "Meter Parse Error:",
//             err.message
//          );

//       }

//       const hasGridMeter =
//       getGridMeters(
//          meterData
//       ).length > 0;

//       const hasDGMeter =
//          getDGMeters(
//             meterData
//          ).length > 0;

//       let midnightMeterData = {};

//       const inverters =
//          Object.entries(
//             inverterData
//          );

//       const meters =
//          Object.entries(
//             meterData
//          );

//       if ( hasGridMeter || hasDGMeter ) {

//          const midnightParams = {

//             TableName:
//                site.tableName,

//             KeyConditionExpression:
//                "deviceId = :deviceId AND #ts >= :start",

//             ExpressionAttributeNames: {

//                "#ts":
//                   "timestamp"

//             },

//             ExpressionAttributeValues: {

//                ":deviceId":
//                   site.deviceId,

//                ":start":
//                   startOfDay

//             },

//             ScanIndexForward:
//                true,

//             Limit: 1

//          };

//          const midnightResult =
//             await dynamoDB.send(
//                new QueryCommand(
//                   midnightParams
//                )
//             );

//          try {

//             if (
//                midnightResult.Items &&
//                midnightResult.Items.length
//             ) {

//                midnightMeterData =
//                   typeof midnightResult.Items[0].meters === "string"
//                      ? JSON.parse(
//                         midnightResult.Items[0].meters
//                      )
//                      : midnightResult.Items[0].meters || {};

//             }

//          }

//          catch (err) {

//             console.log(
//                "Midnight Meter Parse Error:",
//                err.message
//             );

//             midnightMeterData = {};

//          }

//       }

//       // =========================
//       // SOLAR LIVE (kW)
//       // =========================

//       const solarPlantLive =
//          inverters.reduce(

//             (sum, [_, inv]) => {
//                console.log("inv data", inv?.AC_Active_Power);
//                return (
//                   sum +
//                   (
//                      Number(
//                         inv?.AC_Active_Power || 0
//                      ) / 1000
//                   )
//                );

//             },

//             0

//          );


//       // =========================
//       // LIFETIME (kWh)
//       // =========================

//       const lifeTime =
//          inverters.reduce(

//             (sum, [_, inv]) => {

//                return (
//                   sum +
//                   Number(
//                      inv?.kWh_Total_Active || 0
//                   )
//                );

//             },

//             0

//          );



//       const currentTotalGeneration =
//          inverters.reduce(

//          (sum, [_, inv]) => {

//             return (
//                sum +
//                Number(
//                   inv?.kWh_Total_Active || 0
//                )
//             );

//          },

//          0

//       );

//       const midnightTotalGeneration =
//          Object.values(
//             midnightInverterData
//          ).reduce(

//          (sum, inv) => {

//             return (
//                sum +
//                Number(
//                   inv?.kWh_Total_Active || 0
//                )
//             );

//          },

//          0

//       );

//       console.log("midnigh",midnightInverterData);
//       console.log("midnighTotal",midnightTotalGeneration);
//       // =========================
//       // TODAY GENERATION (kWh)
//       // =========================

//       const solarGenerationToday =
//          Math.max(
//             0,
//             currentTotalGeneration -
//             midnightTotalGeneration
//          );

//       // =========================
//       // Current Values
//       // =========================

//       const currentGridImport =
//          getTotalGridImport(
//             meterData
//          );

//       const currentGridExport =
//          getTotalGridExport(
//             meterData
//          );

//       const currentDGImport =
//          getTotalDGImport(
//             meterData
//          );

//       // =========================
//       // Midnight Values
//       // =========================

//       const midnightGridImport =
//          getTotalGridImport(
//             midnightMeterData
//          );

//       const midnightGridExport =
//          getTotalGridExport(
//             midnightMeterData
//          );

//       const midnightDGImport =
//          getTotalDGImport(
//             midnightMeterData
//          );

//       // =========================
//       // Daily Calculations
//       // =========================

//       const todayRsebImport =
//          Math.max(
//             0,
//             currentGridImport -
//             midnightGridImport
//          );

//       const todayRsebExport =
//          Math.max(
//             0,
//             currentGridExport -
//             midnightGridExport
//          );

//       const todayDGGeneration =
//          Math.max(
//             0,
//             currentDGImport -
//             midnightDGImport
//          );

//       // =========================
//       // Live Power
//       // =========================

//       const gridLive =
//          getTotalGridPower(
//             meterData
//          ) / 1000;

//       const dgLive =
//          getTotalDGPower(
//             meterData
//          ) / 1000;

//       // =========================
//       // Plant Load
//       // =========================

//       let plantLoad = 0;

//       if (
//          hasGridMeter ||
//          hasDGMeter
//       ) {

//          plantLoad =
//             solarPlantLive +
//             gridLive +
//             dgLive;

//       }
//       else {

//          plantLoad =
//             getTotalMeterPower(
//                meterData
//             ) / 1000;

//       }

//       // =========================
//       // ALERTS
//       // =========================

//       const alerts = [];

//       // =========================
//       // RESPONSE
//       // =========================

//       return {

//          success: true,

//          loggerOnline: true,

//          siteName:
//             site.siteName,

//          timestamp:
//             raw.timestamp,

//          // cards: {

//          //    lifetime:
//          //       Number(
//          //          lifeTime.toFixed(2)
//          //       ),

//          //    solarPlantLive:
//          //       Number(
//          //          solarPlantLive.toFixed(2)
//          //       ),

//          //    plantLoad:
//          //       Number(
//          //          plantLoad.toFixed(2)
//          //       ),

//          //    solarGenerationToday:
//          //       Number(
//          //          solarGenerationToday.toFixed(2)
//          //       ),

//          //    inverterCount:
//          //       inverters.length,

//          //    meterCount:
//          //       meters.length,

//          //    // Havells payload me available nahi

//          //    rsebImport: 0,

//          //    rsebExport: 0,

//          //    dgGenerationToday: 0,

//          //    dgLive: 0

//          // },
//          cards: {

//             lifetime:
//                Number(
//                   lifeTime.toFixed(2)
//                ),

//             solarPlantLive:
//                Number(
//                   solarPlantLive.toFixed(2)
//                ),

//             plantLoad:
//                Number(
//                   plantLoad.toFixed(2)
//                ),

//             solarGenerationToday:
//                Number(
//                   solarGenerationToday.toFixed(2)
//                ),

//             inverterCount:
//                inverters.length,

//             meterCount:
//                meters.length,

//             rsebImport:
//                Number(
//                   todayRsebImport.toFixed(2)
//                ),

//             rsebExport:
//                Number(
//                   todayRsebExport.toFixed(2)
//                ),

//             dgGenerationToday:
//                Number(
//                   todayDGGeneration.toFixed(2)
//                ),

//             dgLive:
//                Number(
//                   dgLive.toFixed(2)
//                ),

//             gridLive: 
//                Number(gridLive.toFixed(2)),  
//             // =====================
//             // DG STATUS
//             // =====================

//             dg1Status:
//                meterData?.meter_dg?.AC_Active_Power > 0
//                   ? 'Running'
//                   : 'Stopped',

//             dg2Status:
//                meterData?.meter_dg58?.AC_Active_Power > 0
//                   ? 'Running'
//                   : 'Stopped',

//             dg3Status:
//                'Unavailable',
            

//          },

//          inverters:
//             inverterData,

//          meters:
//             meterData,

//          alerts

//       };

      

//    }

//    catch (err) {

//       console.log(
//          "LIVE SERVICE ERROR:",
//          err
//       );

//       return {

//          success: false,

//          message:
//             err.message

//       };

//    }

// };

// ===============================================sab chal raha hai time jada le raha hai 22/06/26

// const dynamoDB = require("../aws/dynamodb");

// const {
//    QueryCommand
// } = require("@aws-sdk/lib-dynamodb");

// const sites = require("../constants/sites");

// function parseData(data) {
//    if (!data) return {};

//    if (typeof data === "string") {
//       try {
//          return JSON.parse(data);
//       } catch {
//          return {};
//       }
//    }

//    return data || {};
// }

// function toNumber(value) {
//    return Number(value || 0);
// }

// function round(value) {
//    return Number(toNumber(value).toFixed(2));
// }

// function getMetersByType(meters = {}, type) {
//    return Object.entries(meters).filter(([key]) =>
//       key.toLowerCase().includes(type)
//    );
// }

// function sumMeters(meters = {}, type, field) {
//    return getMetersByType(meters, type).reduce((sum, [, meter]) => {
//       return sum + toNumber(meter?.[field]);
//    }, 0);
// }

// function sumAllMeterPower(meters = {}) {
//    return Object.values(meters).reduce((sum, meter) => {
//       return sum + toNumber(meter?.AC_Active_Power);
//    }, 0);
// }

// function sumInverters(inverters = {}, field) {
//    return Object.values(inverters).reduce((sum, inverter) => {
//       return sum + toNumber(inverter?.[field]);
//    }, 0);
// }

// function getStartOfPayloadDayUTC(timestamp) {
//    const date = new Date(timestamp);

//    return new Date(
//       Date.UTC(
//          date.getUTCFullYear(),
//          date.getUTCMonth(),
//          date.getUTCDate(),
//          0,
//          0,
//          0
//       )
//    ).toISOString();
// }

// async function getLatestRow(site) {
//    const result = await dynamoDB.send(
//       new QueryCommand({
//          TableName: site.tableName,

//          KeyConditionExpression:
//             "deviceId = :deviceId AND #ts >= :start",

//          ExpressionAttributeNames: {
//             "#ts": "timestamp"
//          },

//          ExpressionAttributeValues: {
//             ":deviceId": site.deviceId,
//             ":start": "2020-01-01T00:00:00.000Z"
//          },

//          ScanIndexForward: false,
//          Limit: 1
//       })
//    );

//    return result.Items?.[0] || null;
// }

// async function getFirstRowAfter(site, start) {
//    const result = await dynamoDB.send(
//       new QueryCommand({
//          TableName: site.tableName,

//          KeyConditionExpression:
//             "deviceId = :deviceId AND #ts >= :start",

//          ExpressionAttributeNames: {
//             "#ts": "timestamp"
//          },

//          ExpressionAttributeValues: {
//             ":deviceId": site.deviceId,
//             ":start": start
//          },

//          ScanIndexForward: true,
//          Limit: 1
//       })
//    );

//    return result.Items?.[0] || null;
// }

// function getOfflineResponse(site) {
//    return {
//       success: true,
//       loggerOnline: false,
//       siteName: site.siteName,
//       timestamp: null,

//       cards: {
//          lifetime: 0,
//          solarPlantLive: 0,
//          plantLoad: 0,
//          solarGenerationToday: 0,
//          inverterCount: 0,
//          meterCount: 0,
//          rsebImport: 0,
//          rsebExport: 0,
//          dgGenerationToday: 0,
//          dgLive: 0,
//          gridLive: 0,
//          dg1Status: "OFFLINE",
//          dg2Status: "OFFLINE",
//          dg3Status: "OFFLINE"
//       },

//       inverters: {},
//       meters: {},
//       alerts: ["Logger Offline"]
//    };
// }

// exports.getLiveData = async (siteId) => {
//    const site = sites[siteId];

//    if (!site) {
//       return {
//          success: false,
//          message: "Invalid Site"
//       };
//    }

//    try {
//       const latestRow = await getLatestRow(site);

//       if (!latestRow) {
//          return getOfflineResponse(site);
//       }

//       const startOfDay =
//          getStartOfPayloadDayUTC(latestRow.timestamp);

//       const midnightRow =
//          await getFirstRowAfter(site, startOfDay);

//       const inverterData =
//          parseData(latestRow.inverters);

//       const meterData =
//          parseData(latestRow.meters);

//       const midnightInverterData =
//          parseData(midnightRow?.inverters);

//       const midnightMeterData =
//          parseData(midnightRow?.meters);

//       const inverterCount =
//          Object.keys(inverterData).length;

//       const meterCount =
//          Object.keys(meterData).length;

//       const solarPlantLive =
//          sumInverters(inverterData, "AC_Active_Power") / 1000;

//       const lifetime =
//          sumInverters(inverterData, "kWh_Total_Active");

//       const currentTotalGeneration =
//          lifetime;

//       const midnightTotalGeneration =
//          sumInverters(midnightInverterData, "kWh_Total_Active");

//       const solarGenerationToday =
//          Math.max(
//             0,
//             currentTotalGeneration - midnightTotalGeneration
//          );

//       const currentGridImport =
//          sumMeters(meterData, "grid", "kWh_Total_Import");

//       const currentGridExport =
//          sumMeters(meterData, "grid", "kWh_Total_Export");

//       const currentDGImport =
//          sumMeters(meterData, "dg", "kWh_Total_Import");

//       const midnightGridImport =
//          sumMeters(midnightMeterData, "grid", "kWh_Total_Import");

//       const midnightGridExport =
//          sumMeters(midnightMeterData, "grid", "kWh_Total_Export");

//       const midnightDGImport =
//          sumMeters(midnightMeterData, "dg", "kWh_Total_Import");

//       const rsebImport =
//          Math.max(0, currentGridImport - midnightGridImport);

//       const rsebExport =
//          Math.max(0, currentGridExport - midnightGridExport);

//       const dgGenerationToday =
//          Math.max(0, currentDGImport - midnightDGImport);

//       const gridLive =
//          sumMeters(meterData, "grid", "AC_Active_Power") / 1000;

//       const dgLive =
//          sumMeters(meterData, "dg", "AC_Active_Power") / 1000;

//       const hasGridOrDG =
//          getMetersByType(meterData, "grid").length > 0 ||
//          getMetersByType(meterData, "dg").length > 0;

//       const plantLoad = hasGridOrDG
//          ? solarPlantLive + gridLive + dgLive
//          : sumAllMeterPower(meterData) / 1000;

//       return {
//          success: true,
//          loggerOnline: true,
//          siteName: site.siteName,
//          timestamp: latestRow.timestamp,
//          serverTs: latestRow.serverTs || null,

//          cards: {
//             lifetime: round(lifetime),
//             solarPlantLive: round(solarPlantLive),
//             plantLoad: round(plantLoad),
//             solarGenerationToday: round(solarGenerationToday),

//             inverterCount,
//             meterCount,

//             rsebImport: round(rsebImport),
//             rsebExport: round(rsebExport),

//             dgGenerationToday: round(dgGenerationToday),
//             dgLive: round(dgLive),
//             gridLive: round(gridLive),

//             dg1Status:
//                toNumber(meterData?.meter_dg?.AC_Active_Power) > 0
//                   ? "Running"
//                   : "Stopped",

//             dg2Status:
//                toNumber(meterData?.meter_dg58?.AC_Active_Power) > 0
//                   ? "Running"
//                   : "Stopped",

//             dg3Status: "Unavailable"
//          },

//          inverters: inverterData,
//          meters: meterData,
//          alerts: []
//       };

//    } catch (err) {
//       console.log("LIVE SERVICE ERROR:", err);

//       return {
//          success: false,
//          message: err.message
//       };
//    }
// };


const dynamoDB = require("../aws/dynamodb");
const { QueryCommand } = require("@aws-sdk/lib-dynamodb");
const sites = require("../constants/sites");

const ZERO_CARDS = {
   lifetime: 0,
   solarPlantLive: 0,
   plantLoad: 0,
   solarGenerationToday: 0,
   inverterCount: 0,
   meterCount: 0,
   rsebImport: 0,
   rsebExport: 0,
   dgGenerationToday: 0,
   dgLive: 0,
   gridLive: 0,
   dg1Status: "OFFLINE",
   dg2Status: "OFFLINE",
   dg3Status: "OFFLINE"
};

// ============================
// Common Helpers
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
   const numeric = Number(value);
   return Number.isFinite(numeric) ? numeric : 0;
}

function round(value, digits = 2) {
   return Number(toNumber(value).toFixed(digits));
}

function positiveDifference(current, base) {
   return Math.max(0, toNumber(current) - toNumber(base));
}

function getUtcDayStart(timestamp) {
   const date = new Date(timestamp);

   if (Number.isNaN(date.getTime())) {
      return new Date().toISOString().slice(0, 10) + "T00:00:00.000Z";
   }

   return new Date(
      Date.UTC(
         date.getUTCFullYear(),
         date.getUTCMonth(),
         date.getUTCDate(),
         0,
         0,
         0,
         0
      )
   ).toISOString();
}

function getSite(siteId) {
   const site = sites[siteId];

   if (!site) {
      const error = new Error("Invalid Site");
      error.statusCode = 404;
      throw error;
   }

   return site;
}

// ============================
// Device/Meter Helpers
// ============================

function getMetersByType(meters = {}, type) {
   const loweredType = String(type || "").toLowerCase();

   return Object.entries(meters).filter(([key]) =>
      key.toLowerCase().includes(loweredType)
   );
}

function sumMeters(meters = {}, type, field) {
   return getMetersByType(meters, type).reduce((sum, [, meter]) => {
      return sum + toNumber(meter?.[field]);
   }, 0);
}

function sumAllMeterPower(meters = {}) {
   return Object.values(meters).reduce((sum, meter) => {
      return sum + toNumber(meter?.AC_Active_Power);
   }, 0);
}

function sumInverters(inverters = {}, field) {
   return Object.values(inverters).reduce((sum, inverter) => {
      return sum + toNumber(inverter?.[field]);
   }, 0);
}

function hasGridOrDgMeter(meters = {}) {
   return (
      getMetersByType(meters, "grid").length > 0 ||
      getMetersByType(meters, "dg").length > 0
   );
}

function getDgStatus(meters = {}, meterKey) {
   return toNumber(meters?.[meterKey]?.AC_Active_Power) > 0
      ? "Running"
      : "Stopped";
}

// ============================
// DynamoDB Helpers
// ============================

async function getLatestRow(site) {
   const result = await dynamoDB.send(
      new QueryCommand({
         TableName: site.tableName,
         KeyConditionExpression: "deviceId = :deviceId",
         ExpressionAttributeValues: {
            ":deviceId": site.deviceId
         },
         ScanIndexForward: false,
         Limit: 1,
         ProjectionExpression: "deviceId, #ts, serverTs, inverters, meters",
         ExpressionAttributeNames: {
            "#ts": "timestamp"
         }
      })
   );

   return result.Items?.[0] || null;
}

async function getFirstRowAfter(site, startTimestamp) {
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
            ":start": startTimestamp
         },
         ScanIndexForward: true,
         Limit: 1,
         ProjectionExpression: "deviceId, #ts, inverters, meters"
      })
   );

   return result.Items?.[0] || null;
}

// ============================
// Response Builders
// ============================

function getOfflineResponse(site) {
   return {
      success: true,
      loggerOnline: false,
      siteName: site.siteName,
      timestamp: null,
      cards: { ...ZERO_CARDS },
      inverters: {},
      meters: {},
      alerts: ["Logger Offline"]
   };
}

function buildCards(current, dayStart) {
   const inverterCount = Object.keys(current.inverters).length;
   const meterCount = Object.keys(current.meters).length;

   const solarPlantLive =
      sumInverters(current.inverters, "AC_Active_Power") / 1000;

   const lifetime =
      sumInverters(current.inverters, "kWh_Total_Active");

   const dayStartLifetime =
      sumInverters(dayStart.inverters, "kWh_Total_Active");

   const solarGenerationToday =
      positiveDifference(lifetime, dayStartLifetime);

   const currentGridImport =
      sumMeters(current.meters, "grid", "kWh_Total_Import");

   const currentGridExport =
      sumMeters(current.meters, "grid", "kWh_Total_Export");

   const currentDgImport =
      sumMeters(current.meters, "dg", "kWh_Total_Import");

   const dayStartGridImport =
      sumMeters(dayStart.meters, "grid", "kWh_Total_Import");

   const dayStartGridExport =
      sumMeters(dayStart.meters, "grid", "kWh_Total_Export");

   const dayStartDgImport =
      sumMeters(dayStart.meters, "dg", "kWh_Total_Import");

   const rsebImport =
      positiveDifference(currentGridImport, dayStartGridImport);

   const rsebExport =
      positiveDifference(currentGridExport, dayStartGridExport);

   const dgGenerationToday =
      positiveDifference(currentDgImport, dayStartDgImport);

   const gridLive =
      sumMeters(current.meters, "grid", "AC_Active_Power") / 1000;

   const dgLive =
      sumMeters(current.meters, "dg", "AC_Active_Power") / 1000;

   const plantLoad =
      hasGridOrDgMeter(current.meters)
         ? solarPlantLive + gridLive + dgLive
         : sumAllMeterPower(current.meters) / 1000;

   return {
      lifetime: round(lifetime),
      solarPlantLive: round(solarPlantLive),
      plantLoad: round(plantLoad),
      solarGenerationToday: round(solarGenerationToday),

      inverterCount,
      meterCount,

      rsebImport: round(rsebImport),
      rsebExport: round(rsebExport),

      dgGenerationToday: round(dgGenerationToday),
      dgLive: round(dgLive),
      gridLive: round(gridLive),

      dg1Status: getDgStatus(current.meters, "meter_dg"),
      dg2Status: getDgStatus(current.meters, "meter_dg58"),
      dg3Status: "Unavailable"
   };
}

function normalizeTelemetry(row = {}) {
   return {
      timestamp: row.timestamp || null,
      serverTs: row.serverTs || null,
      inverters: parseData(row.inverters),
      meters: parseData(row.meters)
   };
}

// ============================
// Public Service
// ============================

exports.getLiveData = async (siteId) => {
   try {
      const site = getSite(siteId);
      const latestRow = await getLatestRow(site);

      if (!latestRow) {
         return getOfflineResponse(site);
      }

      const current =
         normalizeTelemetry(latestRow);

      const dayStartRow =
         await getFirstRowAfter(
            site,
            getUtcDayStart(current.timestamp)
         );

      const dayStart =
         normalizeTelemetry(dayStartRow || {});

      return {
         success: true,
         loggerOnline: true,
         siteName: site.siteName,
         timestamp: current.timestamp,
         serverTs: current.serverTs,
         cards: buildCards(current, dayStart),
         inverters: current.inverters,
         meters: current.meters,
         alerts: []
      };

   } catch (error) {
      return {
         success: false,
         message: error.message || "Live service error"
      };
   }
};
