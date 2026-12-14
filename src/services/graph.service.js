// 16/06/2026
// const {
//    DynamoDBClient,
//    QueryCommand
// } = require("@aws-sdk/client-dynamodb");

// const {
//    unmarshall
// } = require("@aws-sdk/util-dynamodb");

// const sites =
// require("../constants/sites.js");

// const dynamodb =
// new DynamoDBClient({
//    region: "ap-south-1"
// });

// const GROUP_SIZE = 9;
// const MAX_INVERTER_DAILY_KWH = 1000;

// const parseData = (value) => {

//    if (!value) {
//       return {};
//    }

//    if (typeof value === "object") {
//       return value;
//    }

//    try {
//       return JSON.parse(value);
//    } catch {
//       return {};
//    }

// };
// //===========================
// // const getRows = async (
// //    site,
// //    start,
// //    end
// // ) => {

// //     console.log("Table:", site.tableName);
// // console.log("Device:", site.deviceId);

// //    const response =
// //    await dynamodb.send(
// //       new QueryCommand({

// //          TableName:
// //          site.tableName,

// //          KeyConditionExpression:
// //          "deviceId = :deviceId AND #timestamp BETWEEN :start AND :end",

// //          ExpressionAttributeNames: {
// //             "#timestamp":
// //             "timestamp"
// //          },

// //          ExpressionAttributeValues: {

// //             ":deviceId": {
// //                S: site.deviceId
// //             },

// //             ":start": {
// //                S: start
// //             },

// //             ":end": {
// //                S: end
// //             }

// //          },

// //          ScanIndexForward: true

// //       })
// //    );
// // console.log(
// //    response.LastEvaluatedKey
// // );  
// //    return (
// //       response.Items || []
// //    ).map(item =>
// //       unmarshall(item)
// //    );

// // };

// // ===============================aaj ka 15/06/2026
// // const getRows = async (
// //    site,
// //    start,
// //    end
// // ) => {

// //    console.log("Table:", site.tableName);
// //    console.log("Device:", site.deviceId);

// //    let allItems = [];
// //    let lastKey = undefined;

// //    do {

// //       const response =
// //       await dynamodb.send(
// //          new QueryCommand({

// //             TableName:
// //             site.tableName,

// //             KeyConditionExpression:
// //             "deviceId = :deviceId AND #timestamp BETWEEN :start AND :end",

// //             ExpressionAttributeNames: {
// //                "#ts":
// //                "timestamp"
// //             },

// //             ExpressionAttributeValues: {

// //                ":deviceId": {
// //                   S: site.deviceId
// //                },

// //                ":start": {
// //                   S: start
// //                },

// //                ":end": {
// //                   S: end
// //                }

// //             },

// //             ScanIndexForward: true,

// //             ExclusiveStartKey:
// //             lastKey

// //          })
// //       );

// //       allItems.push(
// //          ...(response.Items || [])
// //       );

// //       lastKey =
// //       response.LastEvaluatedKey;

// //       console.log(
// //          "Fetched:",
// //          response.Items?.length || 0,
// //          "Total:",
// //          allItems.length
// //       );

// //    } while (lastKey);

// //    // return allItems.map(
// //    //    item => unmarshall(item)
// //    // );

// //    return allItems
// //       .map(item => unmarshall(item))
// //       .sort((a, b) =>
// //          new Date(a.timestamp) -
// //          new Date(b.timestamp)
// //       );

// // };

// async function getRows(site, start, end) {
//    let allItems = [];
//    let lastKey;

//    do {
//       const response =
//       await dynamodb.send(
//          new QueryCommand({
//             TableName: site.tableName,

//             KeyConditionExpression:
//                "deviceId = :deviceId AND #ts BETWEEN :start AND :end",

//             ExpressionAttributeNames: {
//                "#ts": "timestamp"
//             },

//             ExpressionAttributeValues: {
//                ":deviceId": {
//                   S: site.deviceId
//                },
//                ":start": {
//                   S: start
//                },
//                ":end": {
//                   S: end
//                }
//             },

//             ScanIndexForward: true,
//             ExclusiveStartKey: lastKey
//          })
//       );

//       allItems.push(
//          ...(response.Items || [])
//       );

//       lastKey =
//          response.LastEvaluatedKey;

//    } while (lastKey);

//    return allItems
//       .map(item => unmarshall(item))
//       .sort((a, b) =>
//          new Date(a.timestamp) -
//          new Date(b.timestamp)
//       );
// }



// // // =========================
// // // Individual Inverters Graph
// // // =========================  15/06/2026

// // exports.getInverterGenerationGraph =
// // async (
// //    siteId,
// //    date
// // ) => {

// //    const site =
// //    sites[siteId];

// //    if (!site) {
// //       throw new Error(
// //          "Site not found"
// //       );
// //    }

// //    const selectedDate =
// //    new Date(date);

// //    const start =
// //    new Date(
// //       Date.UTC(
// //          selectedDate.getUTCFullYear(),
// //          selectedDate.getUTCMonth(),
// //          1,
// //          0,
// //          0,
// //          0
// //       )
// //    );

// //    const end =
// //    new Date(
// //       Date.UTC(
// //          selectedDate.getUTCFullYear(),
// //          selectedDate.getUTCMonth() + 1,
// //          0,
// //          23,
// //          59,
// //          59
// //       )
// //    );
// // console.log(
// //    start.toISOString()
// // );

// // console.log(
// //    end.toISOString()
// // );
// //    const rows =
// //    await getRows(
// //       site,
// //       start.toISOString(),
// //       end.toISOString()
// //    );

// //    console.log(
// //    rows.slice(-5).map(r => r.timestamp)
// // );

// //    if (!rows.length) {
// //       return [];
// //    }

// //    console.log(
// //    "Rows Count:",
// //    rows.length
// // );

// // console.log(
// //    "Dates:",
// //    [
// //       ...new Set(
// //          rows.map(
// //             r => r.timestamp.substring(0, 10)
// //          )
// //       )
// //    ]
// // );

// //    const sampleInverters =
// //    parseData(
// //       rows[0].inverters
// //    );

// //    const inverterNames =
// //    Object.keys(
// //       sampleInverters
// //    ).sort((a, b) => {

// //       const aNo =
// //       parseInt(
// //          a.replace(
// //             "inverter_",
// //             ""
// //          )
// //       );

// //       const bNo =
// //       parseInt(
// //          b.replace(
// //             "inverter_",
// //             ""
// //          )
// //       );

// //       return aNo - bNo;

// //    });

// //    const dayMap = {};

// //    rows.forEach(row => {

// //       const day =
// //       row.timestamp.substring(0, 10);

// //       const inverters =
// //       parseData(
// //          row.inverters
// //       );

// //       // Day ka latest record store karo
// //       dayMap[day] =
// //       inverters;

// //    });

// //    const dailyRows = [];

// //    Object.keys(dayMap)
// //    .sort()
// //    .forEach(day => {

// //       const row = {
// //          date: day
// //       };

// //       inverterNames.forEach(
// //          inverter => {

// //             row[inverter] =
// //             Number(
// //                dayMap[day][inverter]
// //                ?.kWh_Day_Active || 0
// //             );

// //          }
// //       );

// //       dailyRows.push(row);

// //    });

// //    const graphs = [];

// //    for (
// //       let i = 0;
// //       i < inverterNames.length;
// //       i += GROUP_SIZE
// //    ) {

// //       const group =
// //       inverterNames.slice(
// //          i,
// //          i + GROUP_SIZE
// //       );

// //       graphs.push({

// //          title:
// //          `Inverters ${i + 1}-${Math.min(
// //             i + GROUP_SIZE,
// //             inverterNames.length
// //          )}`,

// //          inverters:
// //          group,

// //          data:
// //          dailyRows.map(day => {

// //             const item = {
// //                date:
// //                day.date
// //             };

// //             group.forEach(
// //                inverter => {

// //                   item[inverter] =
// //                   day[inverter];

// //                }
// //             );

// //             return item;

// //          })

// //       });

// //    }

// //    return graphs;

// // };

// exports.getInverterGenerationGraph = async (siteId, date) => {
//    console.log("RUNNING NEW TOTAL-ACTIVE GRAPH CODE");

//    const site =
//       sites[siteId];

//    if (!site) {
//       throw new Error("Site not found");
//    }

//    const selectedDate =
//       new Date(date);

//    const start =
//       new Date(
//          Date.UTC(
//             selectedDate.getUTCFullYear(),
//             selectedDate.getUTCMonth(),
//             1,
//             0,
//             0,
//             0
//          )
//       );

//    const end =
//       new Date(
//          Date.UTC(
//             selectedDate.getUTCFullYear(),
//             selectedDate.getUTCMonth() + 1,
//             0,
//             23,
//             59,
//             59
//          )
//       );

//    const rows =
//       await getRows(
//          site,
//          start.toISOString(),
//          end.toISOString()
//       );

//    if (!rows.length) {
//       return [];
//    }

//    let inverterNames = [];

//    for (const row of rows) {
//       const inv =
//          parseData(row.inverters);

//       if (Object.keys(inv).length) {
//          inverterNames =
//             Object.keys(inv);
//          break;
//       }
//    }

//    inverterNames.sort((a, b) =>
//       Number(a.replace("inverter_", "")) -
//       Number(b.replace("inverter_", ""))
//    );

//    const dayMap = {};

//    rows.forEach(row => {
//       const day =
//          row.timestamp.substring(0, 10);

//       const inverters =
//          parseData(row.inverters);

//       if (!dayMap[day]) {
//          dayMap[day] = {
//             first: row,
//             last: row,
//             firstInverters: inverters,
//             lastInverters: inverters
//          };
//       }

//       dayMap[day].last = row;
//       dayMap[day].lastInverters = inverters;
//    });

//    const dailyRows =
//       Object.keys(dayMap)
//          .sort()
//          .map(day => {
//             const row = {
//                date: day
//             };

//             inverterNames.forEach(inverterName => {
//                const first =
//                   Number(
//                      dayMap[day]
//                         .firstInverters?.[inverterName]
//                         ?.kWh_Total_Active || 0
//                   );

//                const last =
//                   Number(
//                      dayMap[day]
//                         .lastInverters?.[inverterName]
//                         ?.kWh_Total_Active || 0
//                   );

//                let generation =
//                   last - first;

//                if (
//                   generation < 0 ||
//                   generation > MAX_INVERTER_DAILY_KWH
//                ) {
//                   generation = 0;
//                }

//                row[inverterName] =
//                   Number(generation.toFixed(2));
//             });

//             return row;
//          });

//    const graphs = [];

//    for (
//       let i = 0;
//       i < inverterNames.length;
//       i += GROUP_SIZE
//    ) {
//       const group =
//          inverterNames.slice(
//             i,
//             i + GROUP_SIZE
//          );

//       graphs.push({
//          title:
//             `Inverters ${i + 1}-${Math.min(
//                i + GROUP_SIZE,
//                inverterNames.length
//             )}`,

//          inverters:
//             group,

//          data:
//             dailyRows.map(day => {
//                const item = {
//                   date: day.date
//                };

//                group.forEach(inverterName => {
//                   item[inverterName] =
//                      day[inverterName];
//                });

//                return item;
//             })
//       });
//    }

//    return graphs;
// };


// // =========================
// // SOLAR GENERATION GRAPH
// // =========================

// exports.getSolarGenerationGraph =
// async (siteId, date) => {

// //       const getRows =
// // async (site, start, end) => {

// //    let items = [];

// //    let ExclusiveStartKey = undefined;

// //    do {

// //       const result =
// //          await dynamoDB.send(
// //             new QueryCommand({

// //                TableName:
// //                   site.tableName,

// //                KeyConditionExpression:
// //                   'deviceId = :deviceId AND #ts BETWEEN :start AND :end',

// //                ExpressionAttributeNames: {
// //                   '#ts': 'timestamp'
// //                },

// //                ExpressionAttributeValues: {

// //                   ':deviceId':
// //                      site.deviceId,

// //                   ':start':
// //                      start,

// //                   ':end':
// //                      end

// //                },

// //                ScanIndexForward: true,

// //                ExclusiveStartKey

// //             })
// //          );

// //       items.push(
// //          ...(result.Items || [])
// //       );

// //       ExclusiveStartKey =
// //          result.LastEvaluatedKey;

// //    } while (ExclusiveStartKey);

// //    items.sort((a, b) => {

// //       return new Date(a.timestamp)
// //       - new Date(b.timestamp);

// //    });

// //    return items;

// // };

// // const parseData = (data) => {

// //    if (!data) {
// //       return {};
// //    }

// //    return typeof data === 'string'
// //       ? JSON.parse(data)
// //       : data;
// // };

//    const site = sites[siteId];

//    if (!site) {
//       return [];
//    }

//    const month =
//       new Date(date);

//    const start =
//       new Date(Date.UTC(
//          month.getUTCFullYear(),
//          month.getUTCMonth(),
//          1
//       ));

//    const end =
//       new Date(Date.UTC(
//          month.getUTCFullYear(),
//          month.getUTCMonth() + 1,
//          0,
//          23,
//          59,
//          59
//       ));

//    const rows =
//       await getRows(
//          site,
//          start.toISOString(),
//          end.toISOString()
//       );

//    const grouped = {};


//    rows.forEach((row) => {

//       if (!row.timestamp) return;

//       const day =
//          row.timestamp.split('T')[0];

//       if (!grouped[day]) {
//          grouped[day] = [];
//       }

//       grouped[day].push(row);

//    });

//    return Object.entries(grouped)
//       .map(([date, records]) => {

//          records.sort((a, b) =>
//             new Date(a.timestamp)
//             - new Date(b.timestamp)
//          );

//          const first =
//             records[0];

//          const last =
//             records[records.length - 1];

//          const firstInverters =
//             parseData(first.inverters || {});

//          const lastInverters =
//             parseData(last.inverters || {});

//          // =========================
//          // FIRST TOTAL
//          // =========================

//          const firstTotal =
//             Object.values(firstInverters)
//             .reduce((sum, inverter) => {

//                return sum +
//                   Number(
//                      inverter?.kWh_Total_Active || 0
//                   );

//             }, 0);

//          // =========================
//          // LAST TOTAL
//          // =========================

//          const lastTotal =
//             Object.values(lastInverters)
//             .reduce((sum, inverter) => {

//                return sum +
//                   Number(
//                      inverter?.kWh_Total_Active || 0
//                   );

//             }, 0);

//          // =========================
//          // DAILY GENERATION
//          // =========================

//          const generation =
//             lastTotal - firstTotal;

//          return {

//             date,

//             generation:
//                Number(
//                   generation.toFixed(2)
//                )

//          };

//       });

// };

// // =========================
// // IMPORT EXPORT GRAPH
// // =========================  

// exports.getImportExportGraph =
// async (siteId, date) => {

// /* =========================================
//    GRID IMPORT
// ========================================= */

// const getGridImport = (
//    meters = {}
// ) => {

//    return Number(

//       Object.entries(meters)

//          .filter(([key]) =>

//             key.toLowerCase().includes('grid')
//          )

//          .reduce((sum, [, meter]) => {

//             return sum +

//                Number(
//                   meter.kWh_Total_Import || 0
//                );

//          }, 0)

//          .toFixed(2)
//    );
// };

// /* =========================================
//    GRID EXPORT
// ========================================= */

// const getGridExport = ( meters = {} ) => {

//    return Number(

//       Object.entries(meters)

//          .filter(([key]) =>

//             key.toLowerCase().includes('grid')
//          )

//          .reduce((sum, [, meter]) => {

//             return sum +

//                Number(
//                   meter.kWh_Total_Export || 0
//                );

//          }, 0)

//          .toFixed(2)
//    );
// };

//    const site = sites[siteId];

//    if (!site) {
//       return [];
//    }

//    const month = new Date(date);

//    const start =
//       new Date(Date.UTC(
//          month.getUTCFullYear(),
//          month.getUTCMonth(),
//          1
//       ));

//    const end =
//       new Date(Date.UTC(
//          month.getUTCFullYear(),
//          month.getUTCMonth() + 1,
//          0,
//          23,
//          59,
//          59
//       ));

//    const rows =
//       await getRows(
//          site,
//          start.toISOString(),
//          end.toISOString()
//    );

//    const grouped = {};


//    rows.forEach((row) => {

//       if (!row.timestamp) return;

//       const day =
//          row.timestamp.split('T')[0];

//       if (!grouped[day]) {
//          grouped[day] = [];
//       }

//       grouped[day].push(row);

//    });

//    return Object.entries(grouped)
//       .map(([date, records]) => {

//          records.sort((a, b) =>
//             new Date(a.timestamp)
//             - new Date(b.timestamp)
//          );

//          const first = records[0];
//          const last = records[records.length - 1];

//          const firstMeters =
//             parseData(first.meters || {});

//          const lastMeters =
//             parseData(last.meters || {});

//          const importValue =
//             Number(getGridImport(lastMeters) || 0)
//             -
//             Number(getGridImport(firstMeters) || 0);

//          const exportValue =
//             Number(getGridExport(lastMeters) || 0)
//             -
//             Number(getGridExport(firstMeters) || 0);

//             console.log(`import: ${Number(importValue.toFixed(2))}`);

//          return {

//             date,

//             import:
//                Number(importValue.toFixed(2)),

//             export:
//                Number(exportValue.toFixed(2))

//          };

//       });

// };

// // =========================
// // INVERTER GRAPH
// // =========================

// exports.getInverterGraph =
// async (siteId, date) => {

// // =========================
// // DAY RANGE
// // =========================

// const getDayRange = (date) => {

//    const start =
//       new Date(`${date}T00:00:00.000Z`);

//    const end =
//       new Date(`${date}T23:59:59.999Z`);

//    return {

//       start: start.toISOString(),

//       end: end.toISOString()

//    };

// };


//    const site = sites[siteId];

//    if (!site) {
//       return [];
//    }

//    const { start, end } =
//       getDayRange(date);

//    const rows =
//       await getRows(
//          site,
//          start,
//          end
//       );

//    const filtered =
//       rows.filter((_, index) => {

//          return index % 20 === 0;

//       });

//    return filtered.map((row) => {

//       const inverters =
//          parseData(row.inverters);

//       const data = {

//          timestamp:
//             row.timestamp

//       };

//       Object.entries(inverters)
//          .forEach(([key, value]) => {

//             // data[key] =
//             //    Number((

//             //       (value.AC_Active_Power || 0)
//             //       / 1000

//             //    ).toFixed(2));

//             let power =
//    Number(
//       value.AC_Active_Power || 0
//    ) / 1000;

// if (
//    power < 0 ||
//    power > 100
// ) {
//    console.log(
//       `Invalid Inverter Power Ignored: ${key} = ${power} kW`
//    );

//    power = 0;
// }

// data[key] =
//    Number(
//       power.toFixed(2)
//    );

//          });

//       return data;

//    });

// };

// // =========================
// // ENERGY SOURCE GRAPH
// // =========================

// exports.getEnergySourceGraph =
// async (siteId, date) => {

//    const getDayRange = (date) => {

//    const start =
//       new Date(`${date}T00:00:00.000Z`);

//    const end =
//       new Date(`${date}T23:59:59.999Z`);

//    return {

//       start: start.toISOString(),

//       end: end.toISOString()

//    };

// };

// /* =========================================
//    SOLAR LIVE (kW)
// ========================================= */

// const getSolarLive = (inverters = {}) => {

//    return Number(

//       (
//          Object.values(inverters)

//             .reduce((sum, inverter) => {

//                return sum +

//                   (
//                      Number(
//                         inverter.AC_Active_Power || 0
//                      )
//                   );

//             }, 0)

//          * 0.001

//       ).toFixed(2)
//    );
// };

//    const getDGTotal = (meters = {}) => {

//    return Number(

//       (
//          Object.entries(meters)

//             .filter(([key]) =>

//                key.toLowerCase().includes('dg')
//             )

//             .reduce((sum, [, meter]) => {

//                return sum +

//                   Number(
//                      meter.AC_Active_Power || 0
//                   );

//             }, 0)

//          * 0.001

//       ).toFixed(2)
//    );
// };



// /* =========================================
//    GRID LIVE (kW)
// ========================================= */

// const getGridLive = (meters = {}) => {

//    return Number(

//       (
//          Object.entries(meters)

//             .filter(([key]) =>

//                key.toLowerCase().includes('grid')
//             )

//             .reduce((sum, [, meter]) => {

//                return sum +

//                   Number(
//                      meter.AC_Active_Power || 0
//                   );

//             }, 0)

//          * 0.001

//       ).toFixed(2)
//    );
// };

//    const site = sites[siteId];

//    if (!site) {
//      return [];
//    }

//    const { start, end } =
//       getDayRange(date);

//    const rows =
//       await getRows(
//          site,
//          start,
//          end
//       );

//    const filtered =
//       rows.filter((_, index) => {

//          return index % 20 === 0;

//       });

//    return filtered.map((row) => {

//       const inverters =
//          parseData(row.inverters);

//       const meters =
//          parseData(row.meters);

//       // const solar =
//       //    getSolarLive(inverters);

//          let solar =
//    getSolarLive(inverters);

// // if (
// //    solar < 0 ||
// //    solar > MAX_SOLAR_CAPACITY
// // ) {
// //    console.log(
// //       `Invalid Solar Value Ignored: ${solar} kW`
// //    );

// //    solar = 0;
// // }

//       const grid =
//          getGridLive(meters);

//       const dg =
//          getDGTotal(meters);

//       return {

//          timestamp:
//             row.timestamp,

//          solar,

//          grid,

//          dg,

//          load:
//             Number((
//                solar +
//                grid +
//                dg
//             ).toFixed(2))

//       };

//    });

// };

// ================================================latest sab sahi hai time delay 22/06/2026
// const {
//    DynamoDBClient,
//    QueryCommand
// } = require("@aws-sdk/client-dynamodb");

// const {
//    unmarshall
// } = require("@aws-sdk/util-dynamodb");

// const sites =
//    require("../constants/sites.js");

// const dynamodb =
//    new DynamoDBClient({
//       region: "ap-south-1"
//    });

// const GROUP_SIZE = 9;
// const SAMPLE_STEP = 20;
// const MAX_INVERTER_DAILY_KWH = 1000;
// const MAX_INVERTER_LIVE_KW = 100;

// // ============================
// // HELPERS
// // ============================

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

// function num(value) {
//    return Number(value || 0);
// }

// function round(value) {
//    return Number(
//       num(value).toFixed(2)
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
//             selected.getUTCMonth() + 1,
//             0,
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

// function getDayRange(date) {
//    const selected =
//       date ? new Date(date) : new Date();

//    const start =
//       new Date(
//          Date.UTC(
//             selected.getUTCFullYear(),
//             selected.getUTCMonth(),
//             selected.getUTCDate(),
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

// function getInverterNumber(key) {
//    return Number(
//       String(key).replace("inverter_", "")
//    );
// }

// function sortInverterKeys(keys = []) {
//    return keys.sort(
//       (a, b) =>
//          getInverterNumber(a) -
//          getInverterNumber(b)
//    );
// }

// function getInverterKeysFromRows(rows = []) {
//    for (const row of rows) {
//       const inverters =
//          parseData(row.inverters);

//       const keys =
//          Object.keys(inverters);

//       if (keys.length) {
//          return sortInverterKeys(keys);
//       }
//    }

//    return [];
// }

// function sumInverterField(
//    inverters = {},
//    field
// ) {
//    return Object.values(inverters)
//       .reduce((sum, inv) => {
//          return sum + num(inv?.[field]);
//       }, 0);
// }

// function getSolarLive(inverters = {}) {
//    return round(
//       sumInverterField(
//          inverters,
//          "AC_Active_Power"
//       ) / 1000
//    );
// }

// function getMeterEntriesByType(
//    meters = {},
//    type
// ) {
//    return Object.entries(meters)
//       .filter(([key]) =>
//          key.toLowerCase().includes(type)
//       );
// }

// function sumMeterField(
//    meters = {},
//    type,
//    field
// ) {
//    return getMeterEntriesByType(
//       meters,
//       type
//    ).reduce((sum, [, meter]) => {
//       return sum + num(meter?.[field]);
//    }, 0);
// }

// function getGridLive(meters = {}) {
//    return round(
//       sumMeterField(
//          meters,
//          "grid",
//          "AC_Active_Power"
//       ) / 1000
//    );
// }

// function getDGLive(meters = {}) {
//    return round(
//       sumMeterField(
//          meters,
//          "dg",
//          "AC_Active_Power"
//       ) / 1000
//    );
// }

// function getAllMeterPower(meters = {}) {
//    return round(
//       Object.values(meters)
//          .reduce((sum, meter) => {
//             return sum + num(meter?.AC_Active_Power);
//          }, 0) / 1000
//    );
// }

// function getGridImport(meters = {}) {
//    return sumMeterField(
//       meters,
//       "grid",
//       "kWh_Total_Import"
//    );
// }

// function getGridExport(meters = {}) {
//    return sumMeterField(
//       meters,
//       "grid",
//       "kWh_Total_Export"
//    );
// }

// function safeDailyGeneration(value) {
//    const generation =
//       num(value);

//    if (
//       generation < 0 ||
//       generation > MAX_INVERTER_DAILY_KWH
//    ) {
//       return 0;
//    }

//    return round(generation);
// }

// function safeInverterLiveKW(value) {
//    const kw =
//       num(value) / 1000;

//    if (
//       kw < 0 ||
//       kw > MAX_INVERTER_LIVE_KW
//    ) {
//       return 0;
//    }

//    return round(kw);
// }

// // ============================
// // DYNAMODB GET ROWS WITH PAGINATION
// // ============================

// async function getRows(
//    site,
//    start,
//    end
// ) {
//    let allItems = [];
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

//       allItems.push(
//          ...(response.Items || [])
//       );

//       lastKey =
//          response.LastEvaluatedKey;

//    } while (lastKey);

//    return allItems.map(item =>
//       unmarshall(item)
//    );
// }

// // ============================
// // 1) ENERGY SOURCE GRAPH
// // daily live trend: solar, grid, dg, load
// // ============================

// exports.getEnergySourceGraph =
//    async (siteId, date) => {

//       const site =
//          sites[siteId];

//       if (!site) {
//          return [];
//       }

//       const {
//          start,
//          end
//       } = getDayRange(date);

//       const rows =
//          await getRows(
//             site,
//             start,
//             end
//          );

//       const data = [];

//       for (
//          let i = 0;
//          i < rows.length;
//          i += SAMPLE_STEP
//       ) {
//          const row =
//             rows[i];

//          const inverters =
//             parseData(row.inverters);

//          const meters =
//             parseData(row.meters);

//          const solar =
//             getSolarLive(inverters);

//          const grid =
//             getGridLive(meters);

//          const dg =
//             getDGLive(meters);

//          let load =
//             solar + grid + dg;

//          if (
//             grid === 0 &&
//             dg === 0 &&
//             Object.keys(meters).length
//          ) {
//             load =
//                getAllMeterPower(meters);
//          }

//          data.push({
//             timestamp:
//                row.timestamp,

//             solar:
//                round(solar),

//             grid:
//                round(grid),

//             dg:
//                round(dg),

//             load:
//                round(load)
//          });
//       }

//       return data;
//    };

// // ============================
// // 2) LIVE INVERTER GRAPH
// // same day power trend per inverter
// // ============================

// exports.getInverterGraph =
//    async (siteId, date) => {

//       const site =
//          sites[siteId];

//       if (!site) {
//          return [];
//       }

//       const {
//          start,
//          end
//       } = getDayRange(date);

//       const rows =
//          await getRows(
//             site,
//             start,
//             end
//          );

//       const data = [];

//       for (
//          let i = 0;
//          i < rows.length;
//          i += SAMPLE_STEP
//       ) {
//          const row =
//             rows[i];

//          const inverters =
//             parseData(row.inverters);

//          const item = {
//             timestamp:
//                row.timestamp
//          };

//          Object.entries(inverters)
//             .forEach(([key, inv]) => {
//                item[key] =
//                   safeInverterLiveKW(
//                      inv?.AC_Active_Power
//                   );
//             });

//          data.push(item);
//       }

//       return data;
//    };

// // ============================
// // 3) IMPORT EXPORT GRAPH
// // month start se daily import/export
// // ============================

// exports.getImportExportGraph =
//    async (siteId, date) => {

//       const site =
//          sites[siteId];

//       if (!site) {
//          return [];
//       }

//       const {
//          start,
//          end
//       } = getMonthRange(date);

//       const rows =
//          await getRows(
//             site,
//             start,
//             end
//          );

//       const dayMap = {};

//       for (const row of rows) {
//          if (!row.timestamp) continue;

//          const day =
//             row.timestamp.slice(0, 10);

//          const meters =
//             parseData(row.meters);

//          if (!dayMap[day]) {
//             dayMap[day] = {
//                firstMeters:
//                   meters,
//                lastMeters:
//                   meters
//             };
//          }

//          dayMap[day].lastMeters =
//             meters;
//       }

//       return Object.keys(dayMap)
//          .sort()
//          .map(day => {

//             const firstMeters =
//                dayMap[day].firstMeters;

//             const lastMeters =
//                dayMap[day].lastMeters;

//             const importValue =
//                Math.max(
//                   0,
//                   getGridImport(lastMeters) -
//                   getGridImport(firstMeters)
//                );

//             const exportValue =
//                Math.max(
//                   0,
//                   getGridExport(lastMeters) -
//                   getGridExport(firstMeters)
//                );

//             return {
//                date: day,
//                import: round(importValue),
//                export: round(exportValue)
//             };
//          });
//    };

// // ============================
// // 4) SOLAR GENERATION GRAPH
// // daily total solar generation
// // first kWh_Total_Active vs last kWh_Total_Active
// // ============================

// exports.getSolarGenerationGraph =
//    async (siteId, date) => {

//       const site =
//          sites[siteId];

//       if (!site) {
//          return [];
//       }

//       const {
//          start,
//          end
//       } = getMonthRange(date);

//       const rows =
//          await getRows(
//             site,
//             start,
//             end
//          );

//       const dayMap = {};

//       for (const row of rows) {
//          if (!row.timestamp) continue;

//          const day =
//             row.timestamp.slice(0, 10);

//          const inverters =
//             parseData(row.inverters);

//          if (!dayMap[day]) {
//             dayMap[day] = {
//                firstInverters:
//                   inverters,
//                lastInverters:
//                   inverters
//             };
//          }

//          dayMap[day].lastInverters =
//             inverters;
//       }

//       return Object.keys(dayMap)
//          .sort()
//          .map(day => {

//             const firstTotal =
//                sumInverterField(
//                   dayMap[day].firstInverters,
//                   "kWh_Total_Active"
//                );

//             const lastTotal =
//                sumInverterField(
//                   dayMap[day].lastInverters,
//                   "kWh_Total_Active"
//                );

//             const generation =
//                Math.max(
//                   0,
//                   lastTotal - firstTotal
//                );

//             return {
//                date: day,
//                generation: round(generation)
//             };
//          });
//    };

// // ============================
// // 5) INVERTER DAILY GENERATION GRAPH
// // grouped: 1-9, 10-18, etc.
// // uses kWh_Total_Active difference
// // fallback: kWh_Day_Active if total diff is 0
// // ============================

// exports.getInverterGenerationGraph =
//    async (siteId, date) => {

//       const site =
//          sites[siteId];

//       if (!site) {
//          throw new Error("Site not found");
//       }

//       const {
//          start,
//          end
//       } = getMonthRange(date);

//       const rows =
//          await getRows(
//             site,
//             start,
//             end
//          );

//       if (!rows.length) {
//          return [];
//       }

//       const inverterNames =
//          getInverterKeysFromRows(rows);

//       const dayMap = {};

//       for (const row of rows) {
//          if (!row.timestamp) continue;

//          const day =
//             row.timestamp.slice(0, 10);

//          const inverters =
//             parseData(row.inverters);

//          if (!dayMap[day]) {
//             dayMap[day] = {
//                firstInverters:
//                   inverters,
//                lastInverters:
//                   inverters
//             };
//          }

//          dayMap[day].lastInverters =
//             inverters;
//       }

//       const dailyRows =
//          Object.keys(dayMap)
//             .sort()
//             .map(day => {

//                const item = {
//                   date: day
//                };

//                inverterNames.forEach(
//                   inverterName => {

//                      const firstInv =
//                         dayMap[day]
//                            .firstInverters?.[inverterName] || {};

//                      const lastInv =
//                         dayMap[day]
//                            .lastInverters?.[inverterName] || {};

//                      const firstTotal =
//                         num(
//                            firstInv?.kWh_Total_Active
//                         );

//                      const lastTotal =
//                         num(
//                            lastInv?.kWh_Total_Active
//                         );

//                      let generation =
//                         lastTotal - firstTotal;

//                      if (
//                         generation <= 0 &&
//                         num(lastInv?.kWh_Day_Active) > 0
//                      ) {
//                         generation =
//                            num(lastInv?.kWh_Day_Active);
//                      }

//                      item[inverterName] =
//                         safeDailyGeneration(
//                            generation
//                         );
//                   }
//                );

//                return item;
//             });

//       const graphs = [];

//       for (
//          let i = 0;
//          i < inverterNames.length;
//          i += GROUP_SIZE
//       ) {
//          const group =
//             inverterNames.slice(
//                i,
//                i + GROUP_SIZE
//             );

//          graphs.push({
//             title:
//                `Inverters ${i + 1}-${Math.min(
//                   i + GROUP_SIZE,
//                   inverterNames.length
//                )}`,

//             inverters:
//                group,

//             data:
//                dailyRows.map(day => {
//                   const item = {
//                      date:
//                         day.date
//                   };

//                   group.forEach(
//                      inverterName => {
//                         item[inverterName] =
//                            day[inverterName];
//                      }
//                   );

//                   return item;
//                })
//          });
//       }

//       return graphs;
//    };


// ============================================heap memory
// const {
//    DynamoDBClient,
//    QueryCommand
// } = require("@aws-sdk/client-dynamodb");

// const {
//    unmarshall
// } = require("@aws-sdk/util-dynamodb");

// const sites =
//    require("../constants/sites.js");

// const dynamodb =
//    new DynamoDBClient({
//       region:
//          process.env.AWS_REGION || "ap-south-1"
//    });

// const GROUP_SIZE = 9;
// const SAMPLE_MINUTES = 20;
// const MAX_INVERTER_DAILY_KWH = 1000;
// const MAX_INVERTER_LIVE_KW = 100;
// const CACHE_TTL_MS =
//    Number(process.env.GRAPH_CACHE_TTL_MS || 45_000);
// const CACHE_MAX_ITEMS =
//    Number(process.env.GRAPH_CACHE_MAX_ITEMS || 300);

// const cache = new Map();

// // ============================
// // BASIC HELPERS
// // ============================

// function getSite(siteId) {
//    const site = sites[siteId];

//    if (!site) {
//       const error = new Error(`Site not found: ${siteId}`);
//       error.statusCode = 404;
//       throw error;
//    }

//    return site;
// }

// function parseData(data) {
//    if (!data) return {};
//    if (typeof data === "object") return data;

//    try {
//       const parsed = JSON.parse(data);
//       return parsed && typeof parsed === "object" ? parsed : {};
//    } catch {
//       return {};
//    }
// }

// function num(value) {
//    const number = Number(value);
//    return Number.isFinite(number) ? number : 0;
// }

// function round(value, digits = 2) {
//    return Number(num(value).toFixed(digits));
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

// function getDayRange(date) {
//    const selected = parseDate(date);

//    const start =
//       new Date(
//          Date.UTC(
//             selected.getUTCFullYear(),
//             selected.getUTCMonth(),
//             selected.getUTCDate(),
//             0,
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
//             59,
//             999
//          )
//       );

//    return {
//       date:
//          start.toISOString().slice(0, 10),
//       start:
//          start.toISOString(),
//       end:
//          end.toISOString()
//    };
// }

// function getMonthDayRanges(date) {
//    const selected = parseDate(date);
//    const year = selected.getUTCFullYear();
//    const month = selected.getUTCMonth();
//    const totalDays =
//       new Date(Date.UTC(year, month + 1, 0)).getUTCDate();

//    return Array.from({ length: totalDays }, (_, index) => {
//       const day =
//          new Date(Date.UTC(year, month, index + 1));

//       return getDayRange(day.toISOString().slice(0, 10));
//    });
// }

// function getInverterNumber(key) {
//    const match = String(key || "").match(/\d+/);
//    return match ? Number(match[0]) : 0;
// }

// function sortInverterKeys(keys = []) {
//    return [...keys].sort(
//       (a, b) =>
//          getInverterNumber(a) -
//          getInverterNumber(b)
//    );
// }

// function getInverterKeys(record) {
//    return sortInverterKeys(
//       Object.keys(record?.inverters || {})
//    );
// }

// function sumInverterField(inverters = {}, field) {
//    return Object.values(inverters)
//       .reduce((sum, inv) => {
//          return sum + num(inv?.[field]);
//       }, 0);
// }

// function getSolarLive(inverters = {}) {
//    return round(
//       sumInverterField(
//          inverters,
//          "AC_Active_Power"
//       ) / 1000
//    );
// }

// function getMeterEntriesByType(meters = {}, type) {
//    const loweredType =
//       String(type || "").toLowerCase();

//    return Object.entries(meters)
//       .filter(([key]) =>
//          key.toLowerCase().includes(loweredType)
//       );
// }

// function sumMeterField(meters = {}, type, field) {
//    return getMeterEntriesByType(meters, type)
//       .reduce((sum, [, meter]) => {
//          return sum + num(meter?.[field]);
//       }, 0);
// }

// function getGridLive(meters = {}) {
//    return round(
//       sumMeterField(
//          meters,
//          "grid",
//          "AC_Active_Power"
//       ) / 1000
//    );
// }

// function getDGLive(meters = {}) {
//    return round(
//       sumMeterField(
//          meters,
//          "dg",
//          "AC_Active_Power"
//       ) / 1000
//    );
// }

// function getAllMeterPower(meters = {}) {
//    return round(
//       Object.values(meters)
//          .reduce((sum, meter) => {
//             return sum + num(meter?.AC_Active_Power);
//          }, 0) / 1000
//    );
// }

// function getGridImport(meters = {}) {
//    return sumMeterField(
//       meters,
//       "grid",
//       "kWh_Total_Import"
//    );
// }

// function getGridExport(meters = {}) {
//    return sumMeterField(
//       meters,
//       "grid",
//       "kWh_Total_Export"
//    );
// }

// function safeDailyGeneration(value) {
//    const generation = num(value);

//    if (
//       generation < 0 ||
//       generation > MAX_INVERTER_DAILY_KWH
//    ) {
//       return 0;
//    }

//    return round(generation);
// }

// function safeInverterLiveKW(value) {
//    const kw =
//       num(value) / 1000;

//    if (
//       kw < 0 ||
//       kw > MAX_INVERTER_LIVE_KW
//    ) {
//       return 0;
//    }

//    return round(kw);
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
// // DYNAMODB HELPERS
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
//    start,
//    end,
//    {
//       fields = [],
//       scanForward = true,
//       limit = 0
//    } = {}
// ) {
//    const key =
//       cacheKey([
//          site.tableName,
//          site.deviceId,
//          start,
//          end,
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
//       const response =
//          await dynamodb.send(
//             new QueryCommand({
//                TableName:
//                   site.tableName,

//                KeyConditionExpression:
//                   "deviceId = :deviceId AND #ts BETWEEN :start AND :end",

//                ExpressionAttributeNames: {
//                   "#ts": "timestamp",
//                   ...(projection.ExpressionAttributeNames || {})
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

//                ProjectionExpression:
//                   projection.ProjectionExpression,

//                ScanIndexForward:
//                   scanForward,

//                Limit:
//                   limit || undefined,

//                ExclusiveStartKey:
//                   lastKey
//             })
//          );

//       items.push(...(response.Items || []));
//       lastKey = response.LastEvaluatedKey;

//    } while (lastKey && (!limit || items.length < limit));

//    const rows =
//       items
//          .slice(0, limit || items.length)
//          .map((item) => unmarshall(item));

//    return setCached(key, rows);
// }

// async function queryFirst(site, start, end, fields = []) {
//    const rows =
//       await queryRows(
//          site,
//          start,
//          end,
//          {
//             fields,
//             scanForward: true,
//             limit: 1
//          }
//       );

//    return rows[0] || null;
// }

// async function queryLast(site, start, end, fields = []) {
//    const rows =
//       await queryRows(
//          site,
//          start,
//          end,
//          {
//             fields,
//             scanForward: false,
//             limit: 1
//          }
//       );

//    return rows[0] || null;
// }

// async function getDayBoundary(site, range, fields) {
//    const [first, last] =
//       await Promise.all([
//          queryFirst(site, range.start, range.end, fields),
//          queryLast(site, range.start, range.end, fields)
//       ]);

//    return {
//       date:
//          range.date,
//       first:
//          first ? normalizeRecord(first) : null,
//       last:
//          last ? normalizeRecord(last) : null
//    };
// }

// function normalizeRecord(row = {}) {
//    return {
//       ...row,
//       inverters:
//          parseData(row.inverters),
//       meters:
//          parseData(row.meters)
//    };
// }

// function sampleRows(rows = [], sampleMinutes = SAMPLE_MINUTES) {
//    const gap = Math.max(1, Number(sampleMinutes || SAMPLE_MINUTES)) * 60_000;
//    const output = [];
//    let nextTime = 0;

//    for (const row of rows) {
//       const time = new Date(row.timestamp).getTime();
//       if (!Number.isFinite(time)) continue;

//       if (time >= nextTime) {
//          output.push(row);
//          nextTime = time + gap;
//       }
//    }

//    return output;
// }

// // ============================
// // 1) ENERGY SOURCE GRAPH
// // ============================

// exports.getEnergySourceGraph =
//    async (siteId, date) => {
//       const site = getSite(siteId);
//       const { start, end } = getDayRange(date);

//       const rows =
//          await queryRows(
//             site,
//             start,
//             end,
//             {
//                fields: ["timestamp", "inverters", "meters"]
//             }
//          );

//       return sampleRows(rows)
//          .map((row) => {
//             const record = normalizeRecord(row);
//             const solar = getSolarLive(record.inverters);
//             const grid = getGridLive(record.meters);
//             const dg = getDGLive(record.meters);

//             let load =
//                solar + grid + dg;

//             if (
//                grid === 0 &&
//                dg === 0 &&
//                Object.keys(record.meters).length
//             ) {
//                load =
//                   getAllMeterPower(record.meters);
//             }

//             return {
//                timestamp:
//                   record.timestamp,
//                solar:
//                   round(solar),
//                grid:
//                   round(grid),
//                dg:
//                   round(dg),
//                load:
//                   round(load)
//             };
//          });
//    };

// // ============================
// // 2) LIVE INVERTER GRAPH
// // ============================

// exports.getInverterGraph =
//    async (siteId, date) => {
//       const site = getSite(siteId);
//       const { start, end } = getDayRange(date);

//       const rows =
//          await queryRows(
//             site,
//             start,
//             end,
//             {
//                fields: ["timestamp", "inverters"]
//             }
//          );

//       return sampleRows(rows)
//          .map((row) => {
//             const record = normalizeRecord(row);
//             const item = {
//                timestamp:
//                   record.timestamp
//             };

//             Object.entries(record.inverters)
//                .forEach(([key, inv]) => {
//                   item[key] =
//                      safeInverterLiveKW(
//                         inv?.AC_Active_Power
//                      );
//                });

//             return item;
//          });
//    };

// // ============================
// // 3) IMPORT EXPORT GRAPH
// // ============================

// exports.getImportExportGraph =
//    async (siteId, date) => {
//       const site = getSite(siteId);
//       const ranges = getMonthDayRanges(date);

//       const boundaries =
//          await mapWithConcurrency(
//             ranges,
//             6,
//             (range) =>
//                getDayBoundary(
//                   site,
//                   range,
//                   ["timestamp", "meters"]
//                )
//          );

//       return boundaries
//          .filter((item) => item.first && item.last)
//          .map(({ date: day, first, last }) => {
//             const importValue =
//                Math.max(
//                   0,
//                   getGridImport(last.meters) -
//                   getGridImport(first.meters)
//                );

//             const exportValue =
//                Math.max(
//                   0,
//                   getGridExport(last.meters) -
//                   getGridExport(first.meters)
//                );

//             return {
//                date: day,
//                import: round(importValue),
//                export: round(exportValue)
//             };
//          });
//    };

// // ============================
// // 4) SOLAR GENERATION GRAPH
// // ============================

// exports.getSolarGenerationGraph =
//    async (siteId, date) => {
//       const site = getSite(siteId);
//       const ranges = getMonthDayRanges(date);

//       const boundaries =
//          await mapWithConcurrency(
//             ranges,
//             6,
//             (range) =>
//                getDayBoundary(
//                   site,
//                   range,
//                   ["timestamp", "inverters"]
//                )
//          );

//       return boundaries
//          .filter((item) => item.first && item.last)
//          .map(({ date: day, first, last }) => {
//             const firstTotal =
//                sumInverterField(
//                   first.inverters,
//                   "kWh_Total_Active"
//                );

//             const lastTotal =
//                sumInverterField(
//                   last.inverters,
//                   "kWh_Total_Active"
//                );

//             return {
//                date:
//                   day,
//                generation:
//                   round(Math.max(0, lastTotal - firstTotal))
//             };
//          });
//    };

// // ============================
// // 5) INVERTER DAILY GENERATION GRAPH
// // ============================

// exports.getInverterGenerationGraph =
//    async (siteId, date) => {
//       const site = getSite(siteId);
//       const ranges = getMonthDayRanges(date);

//       const boundaries =
//          await mapWithConcurrency(
//             ranges,
//             6,
//             (range) =>
//                getDayBoundary(
//                   site,
//                   range,
//                   ["timestamp", "inverters"]
//                )
//          );

//       const validDays =
//          boundaries.filter((item) => item.last);

//       if (!validDays.length) {
//          return [];
//       }

//       const inverterNames =
//          getInverterKeys(validDays[0].last);

//       const dailyRows =
//          validDays.map(({ date: day, first, last }) => {
//             const item = {
//                date: day
//             };

//             inverterNames.forEach((inverterName) => {
//                const firstInv =
//                   first?.inverters?.[inverterName] || {};

//                const lastInv =
//                   last?.inverters?.[inverterName] || {};

//                const firstTotal =
//                   num(firstInv?.kWh_Total_Active);

//                const lastTotal =
//                   num(lastInv?.kWh_Total_Active);

//                let generation =
//                   lastTotal - firstTotal;

//                if (
//                   generation <= 0 &&
//                   num(lastInv?.kWh_Day_Active) > 0
//                ) {
//                   generation =
//                      num(lastInv?.kWh_Day_Active);
//                }

//                item[inverterName] =
//                   safeDailyGeneration(generation);
//             });

//             return item;
//          });

//       const graphs = [];

//       for (
//          let index = 0;
//          index < inverterNames.length;
//          index += GROUP_SIZE
//       ) {
//          const group =
//             inverterNames.slice(
//                index,
//                index + GROUP_SIZE
//             );

//          graphs.push({
//             title:
//                `Inverters ${index + 1}-${Math.min(
//                   index + GROUP_SIZE,
//                   inverterNames.length
//                )}`,
//             inverters:
//                group,
//             data:
//                dailyRows.map((day) => {
//                   const item = {
//                      date:
//                         day.date
//                   };

//                   group.forEach((inverterName) => {
//                      item[inverterName] =
//                         day[inverterName] || 0;
//                   });

//                   return item;
//                })
//          });
//       }

//       return graphs;
//    };


const {
   DynamoDBClient,
   QueryCommand
} = require("@aws-sdk/client-dynamodb");

const {
   unmarshall
} = require("@aws-sdk/util-dynamodb");

const sites =
   require("../constants/sites.js");

const dynamodb =
   new DynamoDBClient({
      region:
         process.env.AWS_REGION || "ap-south-1"
   });

const GROUP_SIZE = 9;
const SAMPLE_MINUTES = 20;
const MAX_INVERTER_DAILY_KWH = 1000;
const MAX_INVERTER_LIVE_KW = 100;
const CACHE_TTL_MS =
   Number(process.env.GRAPH_CACHE_TTL_MS || 45_000);
const CACHE_MAX_ITEMS =
   Number(process.env.GRAPH_CACHE_MAX_ITEMS || 300);

const cache = new Map();

// ============================
// BASIC HELPERS
// ============================

function getSite(siteId) {
   const site = sites[siteId];

   if (!site) {
      const error = new Error(`Site not found: ${siteId}`);
      error.statusCode = 404;
      throw error;
   }

   return site;
}

function parseData(data) {
   if (!data) return {};
   if (typeof data === "object") return data;

   try {
      const parsed = JSON.parse(data);
      return parsed && typeof parsed === "object" ? parsed : {};
   } catch {
      return {};
   }
}

function num(value) {
   const number = Number(value);
   return Number.isFinite(number) ? number : 0;
}

function round(value, digits = 2) {
   return Number(num(value).toFixed(digits));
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

function getDayRange(date) {
   const selected = parseDate(date);

   const start =
      new Date(
         Date.UTC(
            selected.getUTCFullYear(),
            selected.getUTCMonth(),
            selected.getUTCDate(),
            0,
            0,
            0,
            0
         )
      );

   const end =
      new Date(
         Date.UTC(
            selected.getUTCFullYear(),
            selected.getUTCMonth(),
            selected.getUTCDate(),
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
}

function getMonthDayRanges(date) {
   const selected = parseDate(date);
   const year = selected.getUTCFullYear();
   const month = selected.getUTCMonth();
   const totalDays =
      new Date(Date.UTC(year, month + 1, 0)).getUTCDate();

   return Array.from({ length: totalDays }, (_, index) => {
      const day =
         new Date(Date.UTC(year, month, index + 1));

      return getDayRange(day.toISOString().slice(0, 10));
   });
}

function getInverterNumber(key) {
   const match = String(key || "").match(/\d+/);
   return match ? Number(match[0]) : 0;
}

function sortInverterKeys(keys = []) {
   return [...keys].sort(
      (a, b) =>
         getInverterNumber(a) -
         getInverterNumber(b)
   );
}

function getInverterKeys(record) {
   return sortInverterKeys(
      Object.keys(record?.inverters || {})
   );
}

function sumInverterField(inverters = {}, field) {
   return Object.values(inverters)
      .reduce((sum, inv) => {
         return sum + num(inv?.[field]);
      }, 0);
}

function getSolarLive(inverters = {}) {
   return round(
      sumInverterField(
         inverters,
         "AC_Active_Power"
      ) / 1000
   );
}

function getMeterEntriesByType(meters = {}, type) {
   const loweredType =
      String(type || "").toLowerCase();

   return Object.entries(meters)
      .filter(([key]) =>
         key.toLowerCase().includes(loweredType)
      );
}

function sumMeterField(meters = {}, type, field) {
   return getMeterEntriesByType(meters, type)
      .reduce((sum, [, meter]) => {
         return sum + num(meter?.[field]);
      }, 0);
}

function getGridLive(meters = {}) {
   return round(
      sumMeterField(
         meters,
         "grid",
         "AC_Active_Power"
      ) / 1000
   );
}

function getDGLive(meters = {}) {
   return round(
      sumMeterField(
         meters,
         "dg",
         "AC_Active_Power"
      ) / 1000
   );
}

function getAllMeterPower(meters = {}) {
   return round(
      Object.values(meters)
         .reduce((sum, meter) => {
            return sum + num(meter?.AC_Active_Power);
         }, 0) / 1000
   );
}

function getGridImport(meters = {}) {
   return sumMeterField(
      meters,
      "grid",
      "kWh_Total_Import"
   );
}

function getGridExport(meters = {}) {
   return sumMeterField(
      meters,
      "grid",
      "kWh_Total_Export"
   );
}

function safeDailyGeneration(value) {
   const generation = num(value);

   if (
      generation < 0 ||
      generation > MAX_INVERTER_DAILY_KWH
   ) {
      return 0;
   }

   return round(generation);
}

function safeInverterLiveKW(value) {
   const kw =
      num(value) / 1000;

   if (
      kw < 0 ||
      kw > MAX_INVERTER_LIVE_KW
   ) {
      return 0;
   }

   return round(kw);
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
// DYNAMODB HELPERS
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
   start,
   end,
   {
      fields = [],
      scanForward = true,
      limit = 0
   } = {}
) {
   const key =
      cacheKey([
         site.tableName,
         site.deviceId,
         start,
         end,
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
      const response =
         await dynamodb.send(
            new QueryCommand({
               TableName:
                  site.tableName,

               KeyConditionExpression:
                  "deviceId = :deviceId AND #ts BETWEEN :start AND :end",

               ExpressionAttributeNames: {
                  "#ts": "timestamp",
                  ...(projection.ExpressionAttributeNames || {})
               },

               ExpressionAttributeValues: {
                  ":deviceId": {
                     S: site.deviceId
                  },
                  ":start": {
                     S: start
                  },
                  ":end": {
                     S: end
                  }
               },

               ProjectionExpression:
                  projection.ProjectionExpression,

               ScanIndexForward:
                  scanForward,

               Limit:
                  limit || undefined,

               ExclusiveStartKey:
                  lastKey
            })
         );

      items.push(...(response.Items || []));
      lastKey = response.LastEvaluatedKey;

   } while (lastKey && (!limit || items.length < limit));

   const rows =
      items
         .slice(0, limit || items.length)
         .map((item) => unmarshall(item));

   return shouldCache ? setCached(key, rows) : rows;
}

async function queryFirst(site, start, end, fields = []) {
   const rows =
      await queryRows(
         site,
         start,
         end,
         {
            fields,
            scanForward: true,
            limit: 1
         }
      );

   return rows[0] || null;
}

async function queryLast(site, start, end, fields = []) {
   const rows =
      await queryRows(
         site,
         start,
         end,
         {
            fields,
            scanForward: false,
            limit: 1
         }
      );

   return rows[0] || null;
}

async function getDayBoundary(site, range, fields) {
   const [first, last] =
      await Promise.all([
         queryFirst(site, range.start, range.end, fields),
         queryLast(site, range.start, range.end, fields)
      ]);

   return {
      date:
         range.date,
      first:
         first ? normalizeRecord(first) : null,
      last:
         last ? normalizeRecord(last) : null
   };
}

function normalizeRecord(row = {}) {
   return {
      ...row,
      inverters:
         parseData(row.inverters),
      meters:
         parseData(row.meters)
   };
}

function sampleRows(rows = [], sampleMinutes = SAMPLE_MINUTES) {
   const gap = Math.max(1, Number(sampleMinutes || SAMPLE_MINUTES)) * 60_000;
   const output = [];
   let nextTime = 0;

   for (const row of rows) {
      const time = new Date(row.timestamp).getTime();
      if (!Number.isFinite(time)) continue;

      if (time >= nextTime) {
         output.push(row);
         nextTime = time + gap;
      }
   }

   return output;
}

// ============================
// 1) ENERGY SOURCE GRAPH
// ============================

exports.getEnergySourceGraph =
   async (siteId, date) => {
      const site = getSite(siteId);
      const { start, end } = getDayRange(date);

      const rows =
         await queryRows(
            site,
            start,
            end,
            {
               fields: ["timestamp", "inverters", "meters"]
            }
         );

      return sampleRows(rows)
         .map((row) => {
            const record = normalizeRecord(row);
            const solar = getSolarLive(record.inverters);
            const grid = getGridLive(record.meters);
            const dg = getDGLive(record.meters);

            let load =
               solar + grid + dg;

            if (
               grid === 0 &&
               dg === 0 &&
               Object.keys(record.meters).length
            ) {
               load =
                  getAllMeterPower(record.meters);
            }

            return {
               timestamp:
                  record.timestamp,
               solar:
                  round(solar),
               grid:
                  round(grid),
               dg:
                  round(dg),
               load:
                  round(load)
            };
         });
   };

// ============================
// 2) LIVE INVERTER GRAPH
// ============================

exports.getInverterGraph =
   async (siteId, date) => {
      const site = getSite(siteId);
      const { start, end } = getDayRange(date);

      const rows =
         await queryRows(
            site,
            start,
            end,
            {
               fields: ["timestamp", "inverters"]
            }
         );

      return sampleRows(rows)
         .map((row) => {
            const record = normalizeRecord(row);
            const item = {
               timestamp:
                  record.timestamp
            };

            Object.entries(record.inverters)
               .forEach(([key, inv]) => {
                  item[key] =
                     safeInverterLiveKW(
                        inv?.AC_Active_Power
                     );
               });

            return item;
         });
   };

// ============================
// 3) IMPORT EXPORT GRAPH
// ============================

exports.getImportExportGraph =
   async (siteId, date) => {
      const site = getSite(siteId);
      const ranges = getMonthDayRanges(date);

      const boundaries =
         await mapWithConcurrency(
            ranges,
            6,
            (range) =>
               getDayBoundary(
                  site,
                  range,
                  ["timestamp", "meters"]
               )
         );

      return boundaries
         .filter((item) => item.first && item.last)
         .map(({ date: day, first, last }) => {
            const importValue =
               Math.max(
                  0,
                  getGridImport(last.meters) -
                  getGridImport(first.meters)
               );

            const exportValue =
               Math.max(
                  0,
                  getGridExport(last.meters) -
                  getGridExport(first.meters)
               );

            return {
               date: day,
               import: round(importValue),
               export: round(exportValue)
            };
         });
   };

// ============================
// 4) SOLAR GENERATION GRAPH
// ============================

exports.getSolarGenerationGraph =
   async (siteId, date) => {
      const site = getSite(siteId);
      const ranges = getMonthDayRanges(date);

      const boundaries =
         await mapWithConcurrency(
            ranges,
            6,
            (range) =>
               getDayBoundary(
                  site,
                  range,
                  ["timestamp", "inverters"]
               )
         );

      return boundaries
         .filter((item) => item.first && item.last)
         .map(({ date: day, first, last }) => {
            const firstTotal =
               sumInverterField(
                  first.inverters,
                  "kWh_Total_Active"
               );

            const lastTotal =
               sumInverterField(
                  last.inverters,
                  "kWh_Total_Active"
               );

            return {
               date:
                  day,
               generation:
                  round(Math.max(0, lastTotal - firstTotal))
            };
         });
   };

// ============================
// 5) INVERTER DAILY GENERATION GRAPH
// ============================

exports.getInverterGenerationGraph =
   async (siteId, date) => {
      const site = getSite(siteId);
      const ranges = getMonthDayRanges(date);

      const boundaries =
         await mapWithConcurrency(
            ranges,
            6,
            (range) =>
               getDayBoundary(
                  site,
                  range,
                  ["timestamp", "inverters"]
               )
         );

      const validDays =
         boundaries.filter((item) => item.last);

      if (!validDays.length) {
         return [];
      }

      const inverterNames =
         getInverterKeys(validDays[0].last);

      const dailyRows =
         validDays.map(({ date: day, first, last }) => {
            const item = {
               date: day
            };

            inverterNames.forEach((inverterName) => {
               const firstInv =
                  first?.inverters?.[inverterName] || {};

               const lastInv =
                  last?.inverters?.[inverterName] || {};

               const firstTotal =
                  num(firstInv?.kWh_Total_Active);

               const lastTotal =
                  num(lastInv?.kWh_Total_Active);

               let generation =
                  lastTotal - firstTotal;

               if (
                  generation <= 0 &&
                  num(lastInv?.kWh_Day_Active) > 0
               ) {
                  generation =
                     num(lastInv?.kWh_Day_Active);
               }

               item[inverterName] =
                  safeDailyGeneration(generation);
            });

            return item;
         });

      const graphs = [];

      for (
         let index = 0;
         index < inverterNames.length;
         index += GROUP_SIZE
      ) {
         const group =
            inverterNames.slice(
               index,
               index + GROUP_SIZE
            );

         graphs.push({
            title:
               `Inverters ${index + 1}-${Math.min(
                  index + GROUP_SIZE,
                  inverterNames.length
               )}`,
            inverters:
               group,
            data:
               dailyRows.map((day) => {
                  const item = {
                     date:
                        day.date
                  };

                  group.forEach((inverterName) => {
                     item[inverterName] =
                        day[inverterName] || 0;
                  });

                  return item;
               })
         });
      }

      return graphs;
   };
