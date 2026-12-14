// // const dynamoDB =
// // require("../aws/dynamodb");

// // const {
// //    QueryCommand
// // } = require("@aws-sdk/lib-dynamodb");

// // const sites =
// // require("../constants/sites");

// // const GROUP_SIZE = 10;

// // function parseData(data) {
// //    if (!data) return {};

// //    if (typeof data === "object") {
// //       return data;
// //    }

// //    try {
// //       return JSON.parse(data);
// //    } catch {
// //       return {};
// //    }
// // }

// // function num(value) {
// //    return Number(value || 0);
// // }

// // function round(value, digit = 2) {
// //    return Number(
// //       Number(value || 0).toFixed(digit)
// //    );
// // }

// // async function getLatestRow(site) {
// //    const result =
// //       await dynamoDB.send(
// //          new QueryCommand({
// //             TableName: site.tableName,

// //             KeyConditionExpression:
// //                "deviceId = :deviceId AND #ts >= :start",

// //             ExpressionAttributeNames: {
// //                "#ts": "timestamp"
// //             },

// //             ExpressionAttributeValues: {
// //                ":deviceId": site.deviceId,
// //                ":start": "2020-01-01T00:00:00.000Z"
// //             },

// //             ScanIndexForward: false,
// //             Limit: 1
// //          })
// //       );

// //    return result.Items?.[0] || null;
// // }

// // async function getFirstRowAfter(site, startTime) {
// //    const result =
// //       await dynamoDB.send(
// //          new QueryCommand({
// //             TableName: site.tableName,

// //             KeyConditionExpression:
// //                "deviceId = :deviceId AND #ts >= :start",

// //             ExpressionAttributeNames: {
// //                "#ts": "timestamp"
// //             },

// //             ExpressionAttributeValues: {
// //                ":deviceId": site.deviceId,
// //                ":start": startTime
// //             },

// //             ScanIndexForward: true,
// //             Limit: 1
// //          })
// //       );

// //    return result.Items?.[0] || null;
// // }

// // function getStartOfDayUTC() {
// //    const now =
// //       new Date();

// //    return new Date(
// //       Date.UTC(
// //          now.getUTCFullYear(),
// //          now.getUTCMonth(),
// //          now.getUTCDate(),
// //          0,
// //          0,
// //          0
// //       )
// //    ).toISOString();
// // }

// // function getStartOfMonthUTC() {
// //    const now =
// //       new Date();

// //    return new Date(
// //       Date.UTC(
// //          now.getUTCFullYear(),
// //          now.getUTCMonth(),
// //          1,
// //          0,
// //          0,
// //          0
// //       )
// //    ).toISOString();
// // }

// // function getSortedInverters(inverters) {
// //    return Object.entries(inverters)
// //       .sort(([a], [b]) => {
// //          return (
// //             Number(a.replace("inverter_", "")) -
// //             Number(b.replace("inverter_", ""))
// //          );
// //       });
// // }

// // function getMpptAndStringData(inv) {
// //    return {
// //       mppt1Voltage:
// //          round(
// //             inv.DC_Voltage_1 ??
// //             inv.MPPT_1_Voltage ??
// //             inv["MPPT-1:V"] ??
// //             0
// //          ),

// //       mppt2Voltage:
// //          round(
// //             inv.DC_Voltage_2 ??
// //             inv.MPPT_2_Voltage ??
// //             inv["MPPT-2:V"] ??
// //             0
// //          ),

// //       mppt3Voltage:
// //          round(
// //             inv.DC_Voltage_3 ??
// //             inv.MPPT_3_Voltage ??
// //             inv["MPPT-3:V"] ??
// //             0
// //          ),

// //       stringCurrents: {
// //          string1: round(inv.DC_Current_1 ?? inv.Current_String_1 ?? 0),
// //          string2: round(inv.DC_Current_2 ?? inv.Current_String_2 ?? 0),
// //          string3: round(inv.DC_Current_3 ?? inv.Current_String_3 ?? 0),
// //          string4: round(inv.DC_Current_4 ?? inv.Current_String_4 ?? 0),
// //          string5: round(inv.DC_Current_5 ?? inv.Current_String_5 ?? 0),
// //          string6: round(inv.DC_Current_6 ?? inv.Current_String_6 ?? 0),
// //          string7: round(inv.DC_Current_7 ?? inv.Current_String_7 ?? 0),
// //          string8: round(inv.DC_Current_8 ?? inv.Current_String_8 ?? 0),
// //          string9: round(inv.DC_Current_9 ?? inv.Current_String_9 ?? 0),
// //          string10: round(inv.DC_Current_10 ?? inv.Current_String_10 ?? 0),
// //          string11: round(inv.DC_Current_11 ?? inv.Current_String_11 ?? 0),
// //          string12: round(inv.DC_Current_12 ?? inv.Current_String_12 ?? 0)
// //       }
// //    };
// // }

// // function makeGroups(inverterCards) {
// //    const groups = [];

// //    for (
// //       let i = 0;
// //       i < inverterCards.length;
// //       i += GROUP_SIZE
// //    ) {
// //       const group =
// //          inverterCards.slice(i, i + GROUP_SIZE);

// //       groups.push({
// //          title:
// //             `Inverters ${i + 1}-${Math.min(
// //                i + GROUP_SIZE,
// //                inverterCards.length
// //             )}`,

// //          inverters:
// //             group
// //       });
// //    }

// //    return groups;
// // }

// // exports.getInverterDashboard =
// // async (siteId) => {

// //    const site =
// //       sites[siteId];

// //    if (!site) {
// //       return {
// //          success: false,
// //          message: "Invalid Site"
// //       };
// //    }

// //    const [
// //       latestRow,
// //       dayStartRow,
// //       monthStartRow
// //    ] =
// //       await Promise.all([
// //          getLatestRow(site),
// //          getFirstRowAfter(site, getStartOfDayUTC()),
// //          getFirstRowAfter(site, getStartOfMonthUTC())
// //       ]);

// //    if (!latestRow) {
// //       return {
// //          success: true,
// //          loggerOnline: false,
// //          siteName: site.siteName,
// //          timestamp: null,
// //          summary: {
// //             totalLiveKW: 0,
// //             totalTodayKWh: 0,
// //             totalMonthKWh: 0,
// //             totalLifetimeKWh: 0,
// //             inverterCount: 0
// //          },
// //          groups: []
// //       };
// //    }

// //    const currentInverters =
// //       parseData(latestRow.inverters);

// //    const dayStartInverters =
// //       parseData(dayStartRow?.inverters);

// //    const monthStartInverters =
// //       parseData(monthStartRow?.inverters);

// //    const inverterCards =
// //       getSortedInverters(currentInverters)
// //          .map(([key, inv]) => {

// //             const dayStartTotal =
// //                num(
// //                   dayStartInverters?.[key]
// //                      ?.kWh_Total_Active
// //                );

// //             const monthStartTotal =
// //                num(
// //                   monthStartInverters?.[key]
// //                      ?.kWh_Total_Active
// //                );

// //             const currentTotal =
// //                num(inv?.kWh_Total_Active);

// //             let todayGeneration =
// //                currentTotal - dayStartTotal;

// //             let monthGeneration =
// //                currentTotal - monthStartTotal;

// //             if (todayGeneration < 0) {
// //                todayGeneration = 0;
// //             }

// //             if (monthGeneration < 0) {
// //                monthGeneration = 0;
// //             }

// //             return {
// //                key,

// //                inverterNo:
// //                   Number(
// //                      key.replace("inverter_", "")
// //                   ),

// //                liveKW:
// //                   round(
// //                      num(inv?.AC_Active_Power) / 1000
// //                   ),

// //                todayGenerationKWh:
// //                   round(todayGeneration),

// //                monthGenerationKWh:
// //                   round(monthGeneration),

// //                lifetimeKWh:
// //                   round(currentTotal),

// //                statusCode:
// //                   inv?.Status_Code ?? null,

// //                status:
// //                   num(inv?.AC_Active_Power) > 0
// //                      ? "Running"
// //                      : "Stopped",

// //                percent:
// //                   round(inv?.percent || 0),

// //                ...getMpptAndStringData(inv)
// //             };
// //          });

// //    const summary =
// //       inverterCards.reduce(
// //          (acc, inv) => {
// //             acc.totalLiveKW += inv.liveKW;
// //             acc.totalTodayKWh += inv.todayGenerationKWh;
// //             acc.totalMonthKWh += inv.monthGenerationKWh;
// //             acc.totalLifetimeKWh += inv.lifetimeKWh;
// //             return acc;
// //          },
// //          {
// //             totalLiveKW: 0,
// //             totalTodayKWh: 0,
// //             totalMonthKWh: 0,
// //             totalLifetimeKWh: 0,
// //             inverterCount: inverterCards.length
// //          }
// //       );

// //    summary.totalLiveKW =
// //       round(summary.totalLiveKW);

// //    summary.totalTodayKWh =
// //       round(summary.totalTodayKWh);

// //    summary.totalMonthKWh =
// //       round(summary.totalMonthKWh);

// //    summary.totalLifetimeKWh =
// //       round(summary.totalLifetimeKWh);

// //    return {
// //       success: true,
// //       loggerOnline: true,
// //       siteName: site.siteName,
// //       timestamp: latestRow.timestamp,
// //       summary,
// //       groups: makeGroups(inverterCards)
// //    };
// // };

// const dynamoDB =
//    require("../aws/dynamodb");

// const {
//    QueryCommand
// } = require("@aws-sdk/lib-dynamodb");

// const sites =
//    require("../constants/sites");

// const GROUP_SIZE = 10;

// function num(value) {
//    return Number(value || 0);
// }

// function round(value) {
//    return Number(
//       num(value).toFixed(2)
//    );
// }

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

// function getInverterNo(key) {
//    return Number(
//       String(key).replace("inverter_", "")
//    );
// }

// function getSortedInverters(inverters = {}) {
//    return Object.entries(inverters)
//       .sort(([a], [b]) => {
//          return getInverterNo(a) - getInverterNo(b);
//       });
// }

// function getStartOfMonthUTC(timestamp) {
//    const date =
//       timestamp ? new Date(timestamp) : new Date();

//    return new Date(
//       Date.UTC(
//          date.getUTCFullYear(),
//          date.getUTCMonth(),
//          1,
//          0,
//          0,
//          0
//       )
//    ).toISOString();
// }

// async function getLatestRow(site) {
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

//    return result.Items?.[0] || null;
// }

// async function getFirstRowAfter(site, start) {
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
//                ":start": start
//             },

//             ScanIndexForward: true,
//             Limit: 1
//          })
//       );

//    return result.Items?.[0] || null;
// }

// function getMpptAndStringData(inv = {}) {
//    return {
//       mppt1Voltage:
//          round(
//             inv?.DC_Voltage_1 ||
//             inv?.MPPT_1_Voltage ||
//             inv?.MPPT1_Voltage ||
//             0
//          ),

//       mppt2Voltage:
//          round(
//             inv?.DC_Voltage_2 ||
//             inv?.MPPT_2_Voltage ||
//             inv?.MPPT2_Voltage ||
//             0
//          ),

//       mppt3Voltage:
//          round(
//             inv?.DC_Voltage_3 ||
//             inv?.MPPT_3_Voltage ||
//             inv?.MPPT3_Voltage ||
//             0
//          ),

//       stringCurrents: {
//          string1: round(inv?.DC_Current_1),
//          string2: round(inv?.DC_Current_2),
//          string3: round(inv?.DC_Current_3),
//          string4: round(inv?.DC_Current_4),
//          string5: round(inv?.DC_Current_5),
//          string6: round(inv?.DC_Current_6),
//          string7: round(inv?.DC_Current_7),
//          string8: round(inv?.DC_Current_8),
//          string9: round(inv?.DC_Current_9),
//          string10: round(inv?.DC_Current_10),
//          string11: round(inv?.DC_Current_11),
//          string12: round(inv?.DC_Current_12)
//       }
//    };
// }

// function pickNumber(source = {}, keys = []) {
//    for (const key of keys) {
//       if (source[key] !== undefined && source[key] !== null && source[key] !== "") {
//          return num(source[key]);
//       }
//    }

//    return 0;
// }

// function buildGroups(inverterCards) {
//    const groups = [];

//    for (
//       let i = 0;
//       i < inverterCards.length;
//       i += GROUP_SIZE
//    ) {
//       const group =
//          inverterCards.slice(
//             i,
//             i + GROUP_SIZE
//          );

//       groups.push({
//          title:
//             `Inverters ${i + 1}-${i + group.length}`,

//          inverters:
//             group
//       });
//    }

//    return groups;
// }

// exports.getInverterLive =
//    async (siteId) => {

//       const site =
//          sites[siteId];

//       if (!site) {
//          return {
//             success: false,
//             message: "Invalid Site"
//          };
//       }

//       try {
//          const latestRow =
//             await getLatestRow(site);

//          if (!latestRow) {
//             return {
//                success: true,
//                loggerOnline: false,
//                siteName: site.siteName,
//                timestamp: null,

//                summary: {
//                   totalLiveKW: 0,
//                   totalTodayKWh: 0,
//                   totalMonthKWh: 0,
//                   totalLifetimeKWh: 0,
//                   inverterCount: 0
//                },

//                groups: []
//             };
//          }

//          const monthStart =
//             getStartOfMonthUTC(
//                latestRow.timestamp
//             );

//          const monthStartRow =
//             await getFirstRowAfter(
//                site,
//                monthStart
//             );

//          const currentInverters =
//             parseData(
//                latestRow.inverters
//             );

//          const monthStartInverters =
//             parseData(
//                monthStartRow?.inverters
//             );

//          const inverterCards =
//             getSortedInverters(currentInverters)
//                .map(([key, inv]) => {

//                   const currentTotal =
//                      num(
//                         inv?.kWh_Total_Active
//                      );

//                   const monthStartTotal =
//                      num(
//                         monthStartInverters?.[key]
//                            ?.kWh_Total_Active
//                      );

//                   const todayGeneration =
//                      num(
//                         inv?.kWh_Day_Active
//                      );

//                   const monthGeneration =
//                      Math.max(
//                         0,
//                         currentTotal - monthStartTotal
//                      );

//                   const liveKW =
//                      num(
//                         inv?.AC_Active_Power
//                      ) / 1000;

//                   return {
//                      key,

//                      inverterNo:
//                         getInverterNo(key),

//                      liveKW:
//                         round(liveKW),

//                      todayGenerationKWh:
//                         round(todayGeneration),

//                      monthGenerationKWh:
//                         round(monthGeneration),

//                      lifetimeKWh:
//                         round(currentTotal),

//                      statusCode:
//                         inv?.Status_Code ?? null,

//                      status:
//                         liveKW > 0
//                            ? "Running"
//                            : "Stopped",

//                      percent:
//                         round(
//                            inv?.percent || 0
//                         ),

//                      ...getMpptAndStringData(inv)
//                   };
//                });

//          const summary =
//             inverterCards.reduce(
//                (acc, inv) => {

//                   acc.totalLiveKW +=
//                      inv.liveKW;

//                   acc.totalTodayKWh +=
//                      inv.todayGenerationKWh;

//                   acc.totalMonthKWh +=
//                      inv.monthGenerationKWh;

//                   acc.totalLifetimeKWh +=
//                      inv.lifetimeKWh;

//                   return acc;
//                },
//                {
//                   totalLiveKW: 0,
//                   totalTodayKWh: 0,
//                   totalMonthKWh: 0,
//                   totalLifetimeKWh: 0,
//                   inverterCount:
//                      inverterCards.length
//                }
//             );

//          return {
//             success: true,
//             loggerOnline: true,
//             siteName: site.siteName,
//             timestamp: latestRow.timestamp,

//             summary: {
//                totalLiveKW:
//                   round(summary.totalLiveKW),

//                totalTodayKWh:
//                   round(summary.totalTodayKWh),

//                totalMonthKWh:
//                   round(summary.totalMonthKWh),

//                totalLifetimeKWh:
//                   round(summary.totalLifetimeKWh),

//                inverterCount:
//                   summary.inverterCount
//             },

//             groups:
//                buildGroups(inverterCards)
//          };

//       } catch (err) {

//          console.log(
//             "INVERTER LIVE SERVICE ERROR:",
//             err
//          );

//          return {
//             success: false,
//             message: err.message
//          };
//       }
//    };

// ============================================2nd chance
// const dynamoDB =
//    require("../aws/dynamodb");

// const {
//    QueryCommand
// } = require("@aws-sdk/lib-dynamodb");

// const sites =
//    require("../constants/sites");

// const GROUP_SIZE = 10;

// function num(value) {
//    return Number(value || 0);
// }

// function round(value) {
//    return Number(
//       num(value).toFixed(2)
//    );
// }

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

// function getInverterNo(key) {
//    return Number(
//       String(key).replace("inverter_", "")
//    );
// }

// function getSortedInverters(inverters = {}) {
//    return Object.entries(inverters)
//       .sort(([a], [b]) => {
//          return getInverterNo(a) - getInverterNo(b);
//       });
// }

// function getStartOfMonthUTC(timestamp) {
//    const date =
//       timestamp ? new Date(timestamp) : new Date();

//    return new Date(
//       Date.UTC(
//          date.getUTCFullYear(),
//          date.getUTCMonth(),
//          1,
//          0,
//          0,
//          0
//       )
//    ).toISOString();
// }

// async function getLatestRow(site) {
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

//    return result.Items?.[0] || null;
// }

// async function getFirstRowAfter(site, start) {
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
//                ":start": start
//             },

//             ScanIndexForward: true,
//             Limit: 1
//          })
//       );

//    return result.Items?.[0] || null;
// }

// function getMpptAndStringData(inv = {}) {
//    return {
//       mppt1Voltage:
//          round(
//             inv?.DC_Voltage_1 ||
//             inv?.MPPT_1_Voltage ||
//             inv?.MPPT1_Voltage ||
//             0
//          ),

//       mppt2Voltage:
//          round(
//             inv?.DC_Voltage_2 ||
//             inv?.MPPT_2_Voltage ||
//             inv?.MPPT2_Voltage ||
//             0
//          ),

//       mppt3Voltage:
//          round(
//             inv?.DC_Voltage_3 ||
//             inv?.MPPT_3_Voltage ||
//             inv?.MPPT3_Voltage ||
//             0
//          ),

//       stringCurrents: {
//          string1: round(inv?.DC_Current_1),
//          string2: round(inv?.DC_Current_2),
//          string3: round(inv?.DC_Current_3),
//          string4: round(inv?.DC_Current_4),
//          string5: round(inv?.DC_Current_5),
//          string6: round(inv?.DC_Current_6),
//          string7: round(inv?.DC_Current_7),
//          string8: round(inv?.DC_Current_8),
//          string9: round(inv?.DC_Current_9),
//          string10: round(inv?.DC_Current_10),
//          string11: round(inv?.DC_Current_11),
//          string12: round(inv?.DC_Current_12)
//       }
//    };
// }

// function pickNumber(source = {}, keys = []) {
//    for (const key of keys) {
//       if (
//          source[key] !== undefined &&
//          source[key] !== null &&
//          source[key] !== ""
//       ) {
//          return num(source[key]);
//       }
//    }

//    return 0;
// }

// function buildGroups(inverterCards) {
//    const groups = [];

//    for (
//       let i = 0;
//       i < inverterCards.length;
//       i += GROUP_SIZE
//    ) {
//       const group =
//          inverterCards.slice(
//             i,
//             i + GROUP_SIZE
//          );

//       groups.push({
//          title:
//             `Inverters ${i + 1}-${i + group.length}`,

//          inverters:
//             group
//       });
//    }

//    return groups;
// }

// exports.getInverterLive =
//    async (siteId) => {

//       const site =
//          sites[siteId];

//       if (!site) {
//          return {
//             success: false,
//             message: "Invalid Site"
//          };
//       }

//       try {
//          const latestRow =
//             await getLatestRow(site);

//          if (!latestRow) {
//             return {
//                success: true,
//                loggerOnline: false,
//                siteName: site.siteName,
//                timestamp: null,

//                summary: {
//                   totalLiveKW: 0,
//                   totalTodayKWh: 0,
//                   totalMonthKWh: 0,
//                   totalLifetimeKWh: 0,
//                   inverterCount: 0
//                },

//                groups: []
//             };
//          }

//          const monthStart =
//             getStartOfMonthUTC(
//                latestRow.timestamp
//             );

//          const monthStartRow =
//             await getFirstRowAfter(
//                site,
//                monthStart
//             );

//          const currentInverters =
//             parseData(
//                latestRow.inverters
//             );

//          const monthStartInverters =
//             parseData(
//                monthStartRow?.inverters
//             );

//          const inverterCards =
//             getSortedInverters(currentInverters)
//                .map(([key, inv]) => {

//                   const currentTotal =
//                      num(
//                         inv?.kWh_Total_Active
//                      );

//                   const monthStartTotal =
//                      num(
//                         monthStartInverters?.[key]
//                            ?.kWh_Total_Active
//                      );

//                   const todayGeneration =
//                      num(
//                         inv?.kWh_Day_Active
//                      );

//                   const monthGeneration =
//                      Math.max(
//                         0,
//                         currentTotal - monthStartTotal
//                      );

//                   const liveKW =
//                      num(
//                         inv?.AC_Active_Power
//                      ) / 1000;

//                   return {
//                      key,

//                      inverterNo:
//                         getInverterNo(key),

//                      liveKW:
//                         round(liveKW),

//                      todayGenerationKWh:
//                         round(todayGeneration),

//                      monthGenerationKWh:
//                         round(monthGeneration),

//                      lifetimeKWh:
//                         round(currentTotal),

//                      runningHoursToday:
//                         round(
//                            pickNumber(inv, [
//                               "Running_Hours_Today",
//                               "Running_Hour_Today",
//                               "Running_Hours_Day",
//                               "Running_Hour_Day",
//                               "Running_Hours",
//                               "runningHoursToday"
//                            ])
//                         ),

//                      runningHoursMonth:
//                         round(
//                            pickNumber(inv, [
//                               "Running_Hours_Month",
//                               "Running_Hour_Month",
//                               "Running_Hours_MTD",
//                               "Running_Hour_MTD",
//                               "runningHoursMonth"
//                            ])
//                         ),

//                      statusCode:
//                         inv?.Status_Code ?? null,

//                      status:
//                         liveKW > 0
//                            ? "Running"
//                            : "Stopped",

//                      percent:
//                         round(
//                            inv?.percent || 0
//                         ),

//                      ...getMpptAndStringData(inv)
//                   };
//                });

//          const summary =
//             inverterCards.reduce(
//                (acc, inv) => {

//                   acc.totalLiveKW +=
//                      inv.liveKW;

//                   acc.totalTodayKWh +=
//                      inv.todayGenerationKWh;

//                   acc.totalMonthKWh +=
//                      inv.monthGenerationKWh;

//                   acc.totalLifetimeKWh +=
//                      inv.lifetimeKWh;

//                   return acc;
//                },
//                {
//                   totalLiveKW: 0,
//                   totalTodayKWh: 0,
//                   totalMonthKWh: 0,
//                   totalLifetimeKWh: 0,
//                   inverterCount:
//                      inverterCards.length
//                }
//             );

//          return {
//             success: true,
//             loggerOnline: true,
//             siteName: site.siteName,
//             timestamp: latestRow.timestamp,

//             summary: {
//                totalLiveKW:
//                   round(summary.totalLiveKW),

//                totalTodayKWh:
//                   round(summary.totalTodayKWh),

//                totalMonthKWh:
//                   round(summary.totalMonthKWh),

//                totalLifetimeKWh:
//                   round(summary.totalLifetimeKWh),

//                inverterCount:
//                   summary.inverterCount
//             },

//             groups:
//                buildGroups(inverterCards)
//          };

//       } catch (err) {

//          console.log(
//             "INVERTER LIVE SERVICE ERROR:",
//             err
//          );

//          return {
//             success: false,
//             message: err.message
//          };
//       }
//    };
// ====================================================3rd sab sahi hai lekin time jada lag raha hai
// const dynamoDB = require("../aws/dynamodb");

// const { QueryCommand } = require("@aws-sdk/lib-dynamodb");

// const sites = require("../constants/sites");

// const GROUP_SIZE = 10;
// const POWER_THRESHOLD_WATT = 100;
// const MAX_INTERVAL_MINUTES = 10;

// function num(value) {
//    return Number(value || 0);
// }

// function round(value) {
//    return Number(num(value).toFixed(2));
// }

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

// function getInverterNo(key) {
//    return Number(String(key).replace("inverter_", ""));
// }

// function getSortedInverters(inverters = {}) {
//    return Object.entries(inverters).sort(
//       ([a], [b]) => getInverterNo(a) - getInverterNo(b)
//    );
// }

// function getStartOfMonthUTC(timestamp) {
//    const d = new Date(timestamp);
//    return new Date(
//       Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), 1, 0, 0, 0)
//    ).toISOString();
// }

// function getStartOfDayUTC(timestamp) {
//    const d = new Date(timestamp);
//    return new Date(
//       Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate(), 0, 0, 0)
//    ).toISOString();
// }

// async function getRows(site, start, end) {
//    let items = [];
//    let lastKey;

//    do {
//       const result = await dynamoDB.send(
//          new QueryCommand({
//             TableName: site.tableName,
//             KeyConditionExpression:
//                "deviceId = :deviceId AND #ts BETWEEN :start AND :end",
//             ExpressionAttributeNames: {
//                "#ts": "timestamp"
//             },
//             ExpressionAttributeValues: {
//                ":deviceId": site.deviceId,
//                ":start": start,
//                ":end": end
//             },
//             ScanIndexForward: true,
//             ExclusiveStartKey: lastKey
//          })
//       );

//       items.push(...(result.Items || []));
//       lastKey = result.LastEvaluatedKey;
//    } while (lastKey);

//    return items.sort(
//       (a, b) => new Date(a.timestamp) - new Date(b.timestamp)
//    );
// }

// function getMpptAndStringData(inv = {}) {
//    return {
//       mppt1Voltage: round(inv?.DC_Voltage_1 || inv?.MPPT_1_Voltage || 0),
//       mppt2Voltage: round(inv?.DC_Voltage_2 || inv?.MPPT_2_Voltage || 0),
//       mppt3Voltage: round(inv?.DC_Voltage_3 || inv?.MPPT_3_Voltage || 0),

//       stringCurrents: {
//          string1: round(inv?.DC_Current_1 || inv?.Current_String_1),
//          string2: round(inv?.DC_Current_2 || inv?.Current_String_2),
//          string3: round(inv?.DC_Current_3 || inv?.Current_String_3),
//          string4: round(inv?.DC_Current_4 || inv?.Current_String_4),
//          string5: round(inv?.DC_Current_5 || inv?.Current_String_5),
//          string6: round(inv?.DC_Current_6 || inv?.Current_String_6),
//          string7: round(inv?.DC_Current_7 || inv?.Current_String_7),
//          string8: round(inv?.DC_Current_8 || inv?.Current_String_8),
//          string9: round(inv?.DC_Current_9 || inv?.Current_String_9),
//          string10: round(inv?.DC_Current_10 || inv?.Current_String_10),
//          string11: round(inv?.DC_Current_11 || inv?.Current_String_11),
//          string12: round(inv?.DC_Current_12 || inv?.Current_String_12)
//       }
//    };
// }

// function calculateRunningHours(rows, inverterKey, startLimit) {
//    let minutes = 0;

//    for (let i = 0; i < rows.length - 1; i++) {
//       const current = rows[i];
//       const next = rows[i + 1];

//       if (new Date(current.timestamp) < new Date(startLimit)) {
//          continue;
//       }

//       const inverters = parseData(current.inverters);
//       const inv = inverters[inverterKey];

//       const power = num(inv?.AC_Active_Power);

//       if (power <= POWER_THRESHOLD_WATT) {
//          continue;
//       }

//       const diffMinutes =
//          (new Date(next.timestamp) - new Date(current.timestamp)) / 60000;

//       if (
//          diffMinutes > 0 &&
//          diffMinutes <= MAX_INTERVAL_MINUTES
//       ) {
//          minutes += diffMinutes;
//       }
//    }

//    return round(minutes / 60);
// }

// function buildGroups(inverterCards) {
//    const groups = [];

//    for (let i = 0; i < inverterCards.length; i += GROUP_SIZE) {
//       const group = inverterCards.slice(i, i + GROUP_SIZE);

//       groups.push({
//          title: `Inverters ${i + 1}-${i + group.length}`,
//          inverters: group
//       });
//    }

//    return groups;
// }

// exports.getInverterLive = async (siteId) => {
//    const site = sites[siteId];

//    if (!site) {
//       return {
//          success: false,
//          message: "Invalid Site"
//       };
//    }

//    try {
//       const now = new Date().toISOString();

//       const monthStart =
//          getStartOfMonthUTC(now);

//       const monthRows =
//          await getRows(site, monthStart, now);

//       if (!monthRows.length) {
//          return {
//             success: true,
//             loggerOnline: false,
//             siteName: site.siteName,
//             timestamp: null,
//             summary: {
//                totalLiveKW: 0,
//                totalTodayKWh: 0,
//                totalMonthKWh: 0,
//                totalLifetimeKWh: 0,
//                inverterCount: 0
//             },
//             groups: []
//          };
//       }

//       const latestRow =
//          monthRows[monthRows.length - 1];

//       const todayStart =
//          getStartOfDayUTC(latestRow.timestamp);

//       const currentInverters =
//          parseData(latestRow.inverters);

//       const monthStartInverters =
//          parseData(monthRows[0].inverters);

//       const inverterCards =
//          getSortedInverters(currentInverters).map(([key, inv]) => {
//             const currentTotal =
//                num(inv?.kWh_Total_Active);

//             const monthStartTotal =
//                num(monthStartInverters?.[key]?.kWh_Total_Active);

//             const monthGeneration =
//                Math.max(0, currentTotal - monthStartTotal);

//             const todayGeneration =
//                num(inv?.kWh_Day_Active);

//             const liveKW =
//                num(inv?.AC_Active_Power) / 1000;

//             return {
//                key,
//                inverterNo: getInverterNo(key),

//                liveKW: round(liveKW),

//                todayGenerationKWh:
//                   round(todayGeneration),

//                monthGenerationKWh:
//                   round(monthGeneration),

//                lifetimeKWh:
//                   round(currentTotal),

//                runningHoursToday:
//                   calculateRunningHours(
//                      monthRows,
//                      key,
//                      todayStart
//                   ),

//                runningHoursMonth:
//                   calculateRunningHours(
//                      monthRows,
//                      key,
//                      monthStart
//                   ),

//                statusCode:
//                   inv?.Status_Code ?? null,

//                status:
//                   liveKW > 0 ? "Running" : "Stopped",

//                percent:
//                   round(inv?.percent || 0),

//                ...getMpptAndStringData(inv)
//             };
//          });

//       const summary =
//          inverterCards.reduce(
//             (acc, inv) => {
//                acc.totalLiveKW += inv.liveKW;
//                acc.totalTodayKWh += inv.todayGenerationKWh;
//                acc.totalMonthKWh += inv.monthGenerationKWh;
//                acc.totalLifetimeKWh += inv.lifetimeKWh;
//                acc.totalRunningHoursToday += inv.runningHoursToday;
//                acc.totalRunningHoursMonth += inv.runningHoursMonth;
//                return acc;
//             },
//             {
//                totalLiveKW: 0,
//                totalTodayKWh: 0,
//                totalMonthKWh: 0,
//                totalLifetimeKWh: 0,
//                totalRunningHoursToday: 0,
//                totalRunningHoursMonth: 0,
//                inverterCount: inverterCards.length
//             }
//          );

//       return {
//          success: true,
//          loggerOnline: true,
//          siteName: site.siteName,
//          timestamp: latestRow.timestamp,

//          summary: {
//             totalLiveKW: round(summary.totalLiveKW),
//             totalTodayKWh: round(summary.totalTodayKWh),
//             totalMonthKWh: round(summary.totalMonthKWh),
//             totalLifetimeKWh: round(summary.totalLifetimeKWh),
//             totalRunningHoursToday: round(summary.totalRunningHoursToday),
//             totalRunningHoursMonth: round(summary.totalRunningHoursMonth),
//             inverterCount: summary.inverterCount
//          },

//          groups: buildGroups(inverterCards)
//       };

//    } catch (err) {
//       console.log("INVERTER LIVE SERVICE ERROR:", err);

//       return {
//          success: false,
//          message: err.message
//       };
//    }
// };

//heap memory
// ====================== 

// const dynamoDB = require("../aws/dynamodb");
// const { QueryCommand } = require("@aws-sdk/lib-dynamodb");
// const sites = require("../constants/sites");

// const GROUP_SIZE = 10;
// const POWER_THRESHOLD_WATT = 100;
// const MAX_INTERVAL_MINUTES = 10;
// const CACHE_TTL_MS = Number(process.env.INVERTER_LIVE_CACHE_TTL_MS || 45_000);
// const CACHE_MAX_ITEMS = Number(process.env.INVERTER_LIVE_CACHE_MAX_ITEMS || 100);

// const cache = new Map();

// // ============================
// // Basic Helpers
// // ============================

// function num(value) {
//    const number = Number(value);
//    return Number.isFinite(number) ? number : 0;
// }

// function round(value, digits = 2) {
//    return Number(num(value).toFixed(digits));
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
//       expiresAt: Date.now() + CACHE_TTL_MS
//    });

//    return value;
// }

// function getSite(siteId) {
//    const site = sites[siteId];

//    if (!site) {
//       const error = new Error("Invalid Site");
//       error.statusCode = 404;
//       throw error;
//    }

//    return site;
// }

// function getInverterNo(key) {
//    const match = String(key || "").match(/\d+/);
//    return match ? Number(match[0]) : 0;
// }

// function getSortedInverters(inverters = {}) {
//    return Object.entries(inverters).sort(
//       ([a], [b]) =>
//          getInverterNo(a) -
//          getInverterNo(b)
//    );
// }

// function getStartOfMonthUTC(timestamp) {
//    const date = new Date(timestamp);
//    return new Date(
//       Date.UTC(
//          date.getUTCFullYear(),
//          date.getUTCMonth(),
//          1,
//          0,
//          0,
//          0,
//          0
//       )
//    ).toISOString();
// }

// function getStartOfDayUTC(timestamp) {
//    const date = new Date(timestamp);
//    return new Date(
//       Date.UTC(
//          date.getUTCFullYear(),
//          date.getUTCMonth(),
//          date.getUTCDate(),
//          0,
//          0,
//          0,
//          0
//       )
//    ).toISOString();
// }

// // ============================
// // DynamoDB Helpers
// // ============================

// async function getRows(site, start, end) {
//    const key =
//       cacheKey([
//          site.tableName,
//          site.deviceId,
//          start,
//          end,
//          "inverter-live"
//       ]);

//    const cached = getCached(key);
//    if (cached) return cached;

//    const items = [];
//    let lastKey;

//    do {
//       const result = await dynamoDB.send(
//          new QueryCommand({
//             TableName: site.tableName,
//             KeyConditionExpression:
//                "deviceId = :deviceId AND #ts BETWEEN :start AND :end",
//             ExpressionAttributeNames: {
//                "#ts": "timestamp"
//             },
//             ExpressionAttributeValues: {
//                ":deviceId": site.deviceId,
//                ":start": start,
//                ":end": end
//             },
//             ProjectionExpression: "#ts, inverters",
//             ScanIndexForward: true,
//             ExclusiveStartKey: lastKey
//          })
//       );

//       items.push(...(result.Items || []));
//       lastKey = result.LastEvaluatedKey;
//    } while (lastKey);

//    return setCached(
//       key,
//       items.sort(
//          (a, b) =>
//             new Date(a.timestamp) -
//             new Date(b.timestamp)
//       )
//    );
// }

// // ============================
// // Inverter Mapping Helpers
// // ============================

// function getMpptAndStringData(inv = {}) {
//    return {
//       mppt1Voltage: round(inv?.DC_Voltage_1 || inv?.MPPT_1_Voltage || 0),
//       mppt2Voltage: round(inv?.DC_Voltage_2 || inv?.MPPT_2_Voltage || 0),
//       mppt3Voltage: round(inv?.DC_Voltage_3 || inv?.MPPT_3_Voltage || 0),

//       stringCurrents: {
//          string1: round(inv?.DC_Current_1 || inv?.Current_String_1),
//          string2: round(inv?.DC_Current_2 || inv?.Current_String_2),
//          string3: round(inv?.DC_Current_3 || inv?.Current_String_3),
//          string4: round(inv?.DC_Current_4 || inv?.Current_String_4),
//          string5: round(inv?.DC_Current_5 || inv?.Current_String_5),
//          string6: round(inv?.DC_Current_6 || inv?.Current_String_6),
//          string7: round(inv?.DC_Current_7 || inv?.Current_String_7),
//          string8: round(inv?.DC_Current_8 || inv?.Current_String_8),
//          string9: round(inv?.DC_Current_9 || inv?.Current_String_9),
//          string10: round(inv?.DC_Current_10 || inv?.Current_String_10),
//          string11: round(inv?.DC_Current_11 || inv?.Current_String_11),
//          string12: round(inv?.DC_Current_12 || inv?.Current_String_12)
//       }
//    };
// }

// function createRunningHourMap(rows, todayStart, monthStart) {
//    const result = {};

//    for (let index = 0; index < rows.length - 1; index += 1) {
//       const current = rows[index];
//       const next = rows[index + 1];

//       const currentTime = new Date(current.timestamp).getTime();
//       const nextTime = new Date(next.timestamp).getTime();
//       const todayStartTime = new Date(todayStart).getTime();
//       const monthStartTime = new Date(monthStart).getTime();

//       if (!Number.isFinite(currentTime) || !Number.isFinite(nextTime)) {
//          continue;
//       }

//       const diffMinutes =
//          (nextTime - currentTime) / 60000;

//       if (
//          diffMinutes <= 0 ||
//          diffMinutes > MAX_INTERVAL_MINUTES
//       ) {
//          continue;
//       }

//       const inverters =
//          parseData(current.inverters);

//       for (const [inverterKey, inverter] of Object.entries(inverters)) {
//          const power =
//             num(inverter?.AC_Active_Power);

//          if (power <= POWER_THRESHOLD_WATT) {
//             continue;
//          }

//          if (!result[inverterKey]) {
//             result[inverterKey] = {
//                todayMinutes: 0,
//                monthMinutes: 0
//             };
//          }

//          if (currentTime >= monthStartTime) {
//             result[inverterKey].monthMinutes += diffMinutes;
//          }

//          if (currentTime >= todayStartTime) {
//             result[inverterKey].todayMinutes += diffMinutes;
//          }
//       }
//    }

//    return result;
// }

// function buildGroups(inverterCards) {
//    const groups = [];

//    for (let index = 0; index < inverterCards.length; index += GROUP_SIZE) {
//       const group =
//          inverterCards.slice(index, index + GROUP_SIZE);

//       groups.push({
//          title:
//             `Inverters ${index + 1}-${index + group.length}`,
//          inverters:
//             group
//       });
//    }

//    return groups;
// }

// function getEmptyResponse(site) {
//    return {
//       success: true,
//       loggerOnline: false,
//       siteName: site.siteName,
//       timestamp: null,
//       summary: {
//          totalLiveKW: 0,
//          totalTodayKWh: 0,
//          totalMonthKWh: 0,
//          totalLifetimeKWh: 0,
//          totalRunningHoursToday: 0,
//          totalRunningHoursMonth: 0,
//          inverterCount: 0
//       },
//       groups: []
//    };
// }

// function buildInverterCards({
//    currentInverters,
//    monthStartInverters,
//    runningHoursMap
// }) {
//    return getSortedInverters(currentInverters).map(([key, inv]) => {
//       const currentTotal =
//          num(inv?.kWh_Total_Active);

//       const monthStartTotal =
//          num(monthStartInverters?.[key]?.kWh_Total_Active);

//       const monthGeneration =
//          Math.max(0, currentTotal - monthStartTotal);

//       const todayGeneration =
//          num(inv?.kWh_Day_Active);

//       const liveKW =
//          num(inv?.AC_Active_Power) / 1000;

//       const running =
//          runningHoursMap[key] || {
//             todayMinutes: 0,
//             monthMinutes: 0
//          };

//       return {
//          key,
//          inverterNo: getInverterNo(key),
//          liveKW: round(liveKW),
//          todayGenerationKWh: round(todayGeneration),
//          monthGenerationKWh: round(monthGeneration),
//          lifetimeKWh: round(currentTotal),
//          runningHoursToday: round(running.todayMinutes / 60),
//          runningHoursMonth: round(running.monthMinutes / 60),
//          statusCode: inv?.Status_Code ?? null,
//          status: liveKW > 0 ? "Running" : "Stopped",
//          percent: round(inv?.percent || 0),
//          ...getMpptAndStringData(inv)
//       };
//    });
// }

// function buildSummary(inverterCards) {
//    const summary =
//       inverterCards.reduce(
//          (acc, inverter) => {
//             acc.totalLiveKW += inverter.liveKW;
//             acc.totalTodayKWh += inverter.todayGenerationKWh;
//             acc.totalMonthKWh += inverter.monthGenerationKWh;
//             acc.totalLifetimeKWh += inverter.lifetimeKWh;
//             acc.totalRunningHoursToday += inverter.runningHoursToday;
//             acc.totalRunningHoursMonth += inverter.runningHoursMonth;
//             return acc;
//          },
//          {
//             totalLiveKW: 0,
//             totalTodayKWh: 0,
//             totalMonthKWh: 0,
//             totalLifetimeKWh: 0,
//             totalRunningHoursToday: 0,
//             totalRunningHoursMonth: 0,
//             inverterCount: inverterCards.length
//          }
//       );

//    return {
//       totalLiveKW: round(summary.totalLiveKW),
//       totalTodayKWh: round(summary.totalTodayKWh),
//       totalMonthKWh: round(summary.totalMonthKWh),
//       totalLifetimeKWh: round(summary.totalLifetimeKWh),
//       totalRunningHoursToday: round(summary.totalRunningHoursToday),
//       totalRunningHoursMonth: round(summary.totalRunningHoursMonth),
//       inverterCount: summary.inverterCount
//    };
// }

// // ============================
// // Public Service
// // ============================

// exports.getInverterLive = async (siteId) => {
//    try {
//       const site = getSite(siteId);
//       const now = new Date().toISOString();
//       const monthStart = getStartOfMonthUTC(now);
//       const monthRows = await getRows(site, monthStart, now);

//       if (!monthRows.length) {
//          return getEmptyResponse(site);
//       }

//       const latestRow =
//          monthRows[monthRows.length - 1];

//       const todayStart =
//          getStartOfDayUTC(latestRow.timestamp);

//       const currentInverters =
//          parseData(latestRow.inverters);

//       const monthStartInverters =
//          parseData(monthRows[0].inverters);

//       const runningHoursMap =
//          createRunningHourMap(
//             monthRows,
//             todayStart,
//             monthStart
//          );

//       const inverterCards =
//          buildInverterCards({
//             currentInverters,
//             monthStartInverters,
//             runningHoursMap
//          });

//       return {
//          success: true,
//          loggerOnline: true,
//          siteName: site.siteName,
//          timestamp: latestRow.timestamp,
//          summary: buildSummary(inverterCards),
//          groups: buildGroups(inverterCards)
//       };

//    } catch (error) {
//       return {
//          success: false,
//          message: error.message || "Inverter live service error"
//       };
//    }
// };


// const dynamoDB = require("../aws/dynamodb");
// const { QueryCommand } = require("@aws-sdk/lib-dynamodb");
// const sites = require("../constants/sites");

// const GROUP_SIZE = 10;
// const POWER_THRESHOLD_WATT = 100;
// const MAX_INTERVAL_MINUTES = 10;
// // ============================
// // Basic Helpers
// // ============================

// function num(value) {
//    const number = Number(value);
//    return Number.isFinite(number) ? number : 0;
// }

// function round(value, digits = 2) {
//    return Number(num(value).toFixed(digits));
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

// function getSite(siteId) {
//    const site = sites[siteId];

//    if (!site) {
//       const error = new Error("Invalid Site");
//       error.statusCode = 404;
//       throw error;
//    }

//    return site;
// }

// function getInverterNo(key) {
//    const match = String(key || "").match(/\d+/);
//    return match ? Number(match[0]) : 0;
// }

// function getSortedInverters(inverters = {}) {
//    return Object.entries(inverters).sort(
//       ([a], [b]) =>
//          getInverterNo(a) -
//          getInverterNo(b)
//    );
// }

// function getStartOfMonthUTC(timestamp) {
//    const date = new Date(timestamp);
//    return new Date(
//       Date.UTC(
//          date.getUTCFullYear(),
//          date.getUTCMonth(),
//          1,
//          0,
//          0,
//          0,
//          0
//       )
//    ).toISOString();
// }

// function getStartOfDayUTC(timestamp) {
//    const date = new Date(timestamp);
//    return new Date(
//       Date.UTC(
//          date.getUTCFullYear(),
//          date.getUTCMonth(),
//          date.getUTCDate(),
//          0,
//          0,
//          0,
//          0
//       )
//    ).toISOString();
// }

// // ============================
// // DynamoDB Helpers
// // ============================

// async function getRows(site, start, end) {
//    const items = [];
//    let lastKey;

//    do {
//       const result = await dynamoDB.send(
//          new QueryCommand({
//             TableName: site.tableName,
//             KeyConditionExpression:
//                "deviceId = :deviceId AND #ts BETWEEN :start AND :end",
//             ExpressionAttributeNames: {
//                "#ts": "timestamp"
//             },
//             ExpressionAttributeValues: {
//                ":deviceId": site.deviceId,
//                ":start": start,
//                ":end": end
//             },
//             ProjectionExpression: "#ts, inverters",
//             ScanIndexForward: true,
//             ExclusiveStartKey: lastKey
//          })
//       );

//       items.push(...(result.Items || []));
//       lastKey = result.LastEvaluatedKey;
//    } while (lastKey);

//    return items.sort(
//       (a, b) =>
//          new Date(a.timestamp) -
//          new Date(b.timestamp)
//    );
// }

// // ============================
// // Inverter Mapping Helpers
// // ============================

// function getMpptAndStringData(inv = {}) {
//    return {
//       mppt1Voltage: round(inv?.DC_Voltage_1 || inv?.MPPT_1_Voltage || 0),
//       mppt2Voltage: round(inv?.DC_Voltage_2 || inv?.MPPT_2_Voltage || 0),
//       mppt3Voltage: round(inv?.DC_Voltage_3 || inv?.MPPT_3_Voltage || 0),

//       stringCurrents: {
//          string1: round(inv?.DC_Current_1 || inv?.Current_String_1),
//          string2: round(inv?.DC_Current_2 || inv?.Current_String_2),
//          string3: round(inv?.DC_Current_3 || inv?.Current_String_3),
//          string4: round(inv?.DC_Current_4 || inv?.Current_String_4),
//          string5: round(inv?.DC_Current_5 || inv?.Current_String_5),
//          string6: round(inv?.DC_Current_6 || inv?.Current_String_6),
//          string7: round(inv?.DC_Current_7 || inv?.Current_String_7),
//          string8: round(inv?.DC_Current_8 || inv?.Current_String_8),
//          string9: round(inv?.DC_Current_9 || inv?.Current_String_9),
//          string10: round(inv?.DC_Current_10 || inv?.Current_String_10),
//          string11: round(inv?.DC_Current_11 || inv?.Current_String_11),
//          string12: round(inv?.DC_Current_12 || inv?.Current_String_12)
//       }
//    };
// }

// function createRunningHourMap(rows, todayStart, monthStart) {
//    const result = {};

//    for (let index = 0; index < rows.length - 1; index += 1) {
//       const current = rows[index];
//       const next = rows[index + 1];

//       const currentTime = new Date(current.timestamp).getTime();
//       const nextTime = new Date(next.timestamp).getTime();
//       const todayStartTime = new Date(todayStart).getTime();
//       const monthStartTime = new Date(monthStart).getTime();

//       if (!Number.isFinite(currentTime) || !Number.isFinite(nextTime)) {
//          continue;
//       }

//       const diffMinutes =
//          (nextTime - currentTime) / 60000;

//       if (
//          diffMinutes <= 0 ||
//          diffMinutes > MAX_INTERVAL_MINUTES
//       ) {
//          continue;
//       }

//       const inverters =
//          parseData(current.inverters);

//       for (const [inverterKey, inverter] of Object.entries(inverters)) {
//          const power =
//             num(inverter?.AC_Active_Power);

//          if (power <= POWER_THRESHOLD_WATT) {
//             continue;
//          }

//          if (!result[inverterKey]) {
//             result[inverterKey] = {
//                todayMinutes: 0,
//                monthMinutes: 0
//             };
//          }

//          if (currentTime >= monthStartTime) {
//             result[inverterKey].monthMinutes += diffMinutes;
//          }

//          if (currentTime >= todayStartTime) {
//             result[inverterKey].todayMinutes += diffMinutes;
//          }
//       }
//    }

//    return result;
// }

// function buildGroups(inverterCards) {
//    const groups = [];

//    for (let index = 0; index < inverterCards.length; index += GROUP_SIZE) {
//       const group =
//          inverterCards.slice(index, index + GROUP_SIZE);

//       groups.push({
//          title:
//             `Inverters ${index + 1}-${index + group.length}`,
//          inverters:
//             group
//       });
//    }

//    return groups;
// }

// function getEmptyResponse(site) {
//    return {
//       success: true,
//       loggerOnline: false,
//       siteName: site.siteName,
//       timestamp: null,
//       summary: {
//          totalLiveKW: 0,
//          totalTodayKWh: 0,
//          totalMonthKWh: 0,
//          totalLifetimeKWh: 0,
//          totalRunningHoursToday: 0,
//          totalRunningHoursMonth: 0,
//          inverterCount: 0
//       },
//       groups: []
//    };
// }

// function buildInverterCards({
//    currentInverters,
//    monthStartInverters,
//    runningHoursMap
// }) {
//    return getSortedInverters(currentInverters).map(([key, inv]) => {
//       const currentTotal =
//          num(inv?.kWh_Total_Active);

//       const monthStartTotal =
//          num(monthStartInverters?.[key]?.kWh_Total_Active);

//       const monthGeneration =
//          Math.max(0, currentTotal - monthStartTotal);

//       const todayGeneration =
//          num(inv?.kWh_Day_Active);

//       const liveKW =
//          num(inv?.AC_Active_Power) / 1000;

//       const running =
//          runningHoursMap[key] || {
//             todayMinutes: 0,
//             monthMinutes: 0
//          };

//       return {
//          key,
//          inverterNo: getInverterNo(key),
//          liveKW: round(liveKW),
//          todayGenerationKWh: round(todayGeneration),
//          monthGenerationKWh: round(monthGeneration),
//          lifetimeKWh: round(currentTotal),
//          runningHoursToday: round(running.todayMinutes / 60),
//          runningHoursMonth: round(running.monthMinutes / 60),
//          statusCode: inv?.Status_Code ?? null,
//          status: liveKW > 0 ? "Running" : "Stopped",
//          percent: round(inv?.percent || 0),
//          ...getMpptAndStringData(inv)
//       };
//    });
// }

// function buildSummary(inverterCards) {
//    const summary =
//       inverterCards.reduce(
//          (acc, inverter) => {
//             acc.totalLiveKW += inverter.liveKW;
//             acc.totalTodayKWh += inverter.todayGenerationKWh;
//             acc.totalMonthKWh += inverter.monthGenerationKWh;
//             acc.totalLifetimeKWh += inverter.lifetimeKWh;
//             acc.totalRunningHoursToday += inverter.runningHoursToday;
//             acc.totalRunningHoursMonth += inverter.runningHoursMonth;
//             return acc;
//          },
//          {
//             totalLiveKW: 0,
//             totalTodayKWh: 0,
//             totalMonthKWh: 0,
//             totalLifetimeKWh: 0,
//             totalRunningHoursToday: 0,
//             totalRunningHoursMonth: 0,
//             inverterCount: inverterCards.length
//          }
//       );

//    return {
//       totalLiveKW: round(summary.totalLiveKW),
//       totalTodayKWh: round(summary.totalTodayKWh),
//       totalMonthKWh: round(summary.totalMonthKWh),
//       totalLifetimeKWh: round(summary.totalLifetimeKWh),
//       totalRunningHoursToday: round(summary.totalRunningHoursToday),
//       totalRunningHoursMonth: round(summary.totalRunningHoursMonth),
//       inverterCount: summary.inverterCount
//    };
// }

// async function getLatestRow(site) {
//    const result = await dynamoDB.send(
//       new QueryCommand({
//          TableName: site.tableName,
//          KeyConditionExpression: "deviceId = :deviceId",
//          ExpressionAttributeValues: {
//             ":deviceId": site.deviceId
//          },
//          ProjectionExpression: "#ts, inverters",
//          ExpressionAttributeNames: {
//             "#ts": "timestamp"
//          },
//          ScanIndexForward: false,
//          Limit: 1
//       })
//    );

//    return result.Items?.[0] || null;
// }

// function isLoggerOnline(timestamp) {
//    if (!timestamp) return false;

//    const diffMinutes =
//       (Date.now() - new Date(timestamp).getTime()) / 60000;

//    return diffMinutes <= 15;
// }

// ============================
// Public Service
// ============================

// exports.getInverterLive = async (siteId) => {
//    try {
//       const site = getSite(siteId);
//       const now = new Date().toISOString();
//       const monthStart = getStartOfMonthUTC(now);
//       const monthRows = await getRows(site, monthStart, now);

//       if (!monthRows.length) {
//          return getEmptyResponse(site);
//       }

//       const latestRow =
//          monthRows[monthRows.length - 1];

//       const todayStart =
//          getStartOfDayUTC(latestRow.timestamp);

//       const currentInverters =
//          parseData(latestRow.inverters);

//       const monthStartInverters =
//          parseData(monthRows[0].inverters);

//       const runningHoursMap =
//          createRunningHourMap(
//             monthRows,
//             todayStart,
//             monthStart
//          );

//       const inverterCards =
//          buildInverterCards({
//             currentInverters,
//             monthStartInverters,
//             runningHoursMap
//          });

//       return {
//          success: true,
//          loggerOnline: true,
//          siteName: site.siteName,
//          timestamp: latestRow.timestamp,
//          summary: buildSummary(inverterCards),
//          groups: buildGroups(inverterCards)
//       };

//    } catch (error) {
//       return {
//          success: false,
//          message: error.message || "Inverter live service error"
//       };
//    }
// };

// exports.getInverterLive = async (siteId) => {
//    try {
//       const site = getSite(siteId);

//       const latestRow = await getLatestRow(site);

//       if (!latestRow) {
//          return getEmptyResponse(site);
//       }

//       const latestTimestamp = latestRow.timestamp;

//       const monthStart =
//          getStartOfMonthUTC(latestTimestamp);

//       const monthRows =
//          await getRows(site, monthStart, latestTimestamp);

//       const rows =
//          monthRows.length ? monthRows : [latestRow];

//       const currentRow =
//          rows[rows.length - 1];

//       const todayStart =
//          getStartOfDayUTC(currentRow.timestamp);

//       const currentInverters =
//          parseData(currentRow.inverters);

//       const monthStartInverters =
//          parseData(rows[0].inverters);

//       const runningHoursMap =
//          createRunningHourMap(
//             rows,
//             todayStart,
//             monthStart
//          );

//       const inverterCards =
//          buildInverterCards({
//             currentInverters,
//             monthStartInverters,
//             runningHoursMap
//          });

//       return {
//          success: true,
//          loggerOnline: isLoggerOnline(currentRow.timestamp),
//          siteName: site.siteName,
//          timestamp: currentRow.timestamp,
//          summary: buildSummary(inverterCards),
//          groups: buildGroups(inverterCards)
//       };

//    } catch (error) {
//       return {
//          success: false,
//          message: error.message || "Inverter live service error"
//       };
//    }
// };



// const dynamoDB = require("../aws/dynamodb");
// const { QueryCommand } = require("@aws-sdk/lib-dynamodb");
// const sites = require("../constants/sites");

// const GROUP_SIZE = 10;
// const POWER_THRESHOLD_WATT = 100;
// const MAX_INTERVAL_MINUTES = 10;
// const LOGGER_ONLINE_MINUTES = 15;

// function num(value) {
//    const number = Number(value);
//    return Number.isFinite(number) ? number : 0;
// }

// function round(value, digits = 2) {
//    return Number(num(value).toFixed(digits));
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

// function getSite(siteId) {
//    const site = sites[siteId];

//    if (!site) {
//       const error = new Error("Invalid Site");
//       error.statusCode = 404;
//       throw error;
//    }

//    return site;
// }

// function getInverterNo(key) {
//    const match = String(key || "").match(/\d+/);
//    return match ? Number(match[0]) : 0;
// }

// function getSortedInverters(inverters = {}) {
//    return Object.entries(inverters).sort(
//       ([a], [b]) => getInverterNo(a) - getInverterNo(b)
//    );
// }

// function getStartOfMonthUTC(timestamp) {
//    const date = new Date(timestamp);

//    return new Date(
//       Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), 1, 0, 0, 0, 0)
//    ).toISOString();
// }

// function getStartOfDayUTC(timestamp) {
//    const date = new Date(timestamp);

//    return new Date(
//       Date.UTC(
//          date.getUTCFullYear(),
//          date.getUTCMonth(),
//          date.getUTCDate(),
//          0,
//          0,
//          0,
//          0
//       )
//    ).toISOString();
// }

// function isLoggerOnline(timestamp) {
//    if (!timestamp) return false;

//    const diffMinutes =
//       (Date.now() - new Date(timestamp).getTime()) / 60000;

//    return diffMinutes <= LOGGER_ONLINE_MINUTES;
// }

// async function getLatestRow(site) {
//    const result = await dynamoDB.send(
//       new QueryCommand({
//          TableName: site.tableName,
//          KeyConditionExpression: "deviceId = :deviceId",
//          ExpressionAttributeValues: {
//             ":deviceId": site.deviceId
//          },
//          ExpressionAttributeNames: {
//             "#ts": "timestamp"
//          },
//          ProjectionExpression: "#ts, inverters",
//          ScanIndexForward: false,
//          Limit: 1
//       })
//    );

//    return result.Items?.[0] || null;
// }

// async function getFirstRowBetween(site, start, end) {
//    const result = await dynamoDB.send(
//       new QueryCommand({
//          TableName: site.tableName,
//          KeyConditionExpression:
//             "deviceId = :deviceId AND #ts BETWEEN :start AND :end",
//          ExpressionAttributeNames: {
//             "#ts": "timestamp"
//          },
//          ExpressionAttributeValues: {
//             ":deviceId": site.deviceId,
//             ":start": start,
//             ":end": end
//          },
//          ProjectionExpression: "#ts, inverters",
//          ScanIndexForward: true,
//          Limit: 1
//       })
//    );

//    return result.Items?.[0] || null;
// }

// async function getRowsBetween(site, start, end) {
//    const rows = [];
//    let lastKey;

//    do {
//       const result = await dynamoDB.send(
//          new QueryCommand({
//             TableName: site.tableName,
//             KeyConditionExpression:
//                "deviceId = :deviceId AND #ts BETWEEN :start AND :end",
//             ExpressionAttributeNames: {
//                "#ts": "timestamp"
//             },
//             ExpressionAttributeValues: {
//                ":deviceId": site.deviceId,
//                ":start": start,
//                ":end": end
//             },
//             ProjectionExpression: "#ts, inverters",
//             ScanIndexForward: true,
//             ExclusiveStartKey: lastKey
//          })
//       );

//       rows.push(...(result.Items || []));
//       lastKey = result.LastEvaluatedKey;
//    } while (lastKey);

//    return rows;
// }

// function getMpptAndStringData(inv = {}) {
//    return {
//       mppt1Voltage: round(inv.DC_Voltage_1 || inv.MPPT_1_Voltage),
//       mppt2Voltage: round(inv.DC_Voltage_2 || inv.MPPT_2_Voltage),
//       mppt3Voltage: round(inv.DC_Voltage_3 || inv.MPPT_3_Voltage),

//       stringCurrents: {
//          string1: round(inv.DC_Current_1 || inv.Current_String_1),
//          string2: round(inv.DC_Current_2 || inv.Current_String_2),
//          string3: round(inv.DC_Current_3 || inv.Current_String_3),
//          string4: round(inv.DC_Current_4 || inv.Current_String_4),
//          string5: round(inv.DC_Current_5 || inv.Current_String_5),
//          string6: round(inv.DC_Current_6 || inv.Current_String_6),
//          string7: round(inv.DC_Current_7 || inv.Current_String_7),
//          string8: round(inv.DC_Current_8 || inv.Current_String_8),
//          string9: round(inv.DC_Current_9 || inv.Current_String_9),
//          string10: round(inv.DC_Current_10 || inv.Current_String_10),
//          string11: round(inv.DC_Current_11 || inv.Current_String_11),
//          string12: round(inv.DC_Current_12 || inv.Current_String_12)
//       }
//    };
// }

// // function createRunningHourMap(rows) {
// //    const result = {};

// //    for (let index = 0; index < rows.length - 1; index += 1) {
// //       const current = rows[index];
// //       const next = rows[index + 1];

// //       const currentTime = new Date(current.timestamp).getTime();
// //       const nextTime = new Date(next.timestamp).getTime();

// //       if (!Number.isFinite(currentTime) || !Number.isFinite(nextTime)) {
// //          continue;
// //       }

// //       const diffMinutes = (nextTime - currentTime) / 60000;

// //       if (diffMinutes <= 0 || diffMinutes > MAX_INTERVAL_MINUTES) {
// //          continue;
// //       }

// //       const inverters = parseData(current.inverters);

// //       for (const [inverterKey, inverter] of Object.entries(inverters)) {
// //          const power = num(inverter.AC_Active_Power);

// //          if (power <= POWER_THRESHOLD_WATT) {
// //             continue;
// //          }

// //          if (!result[inverterKey]) {
// //             result[inverterKey] = {
// //                todayMinutes: 0
// //             };
// //          }

// //          result[inverterKey].todayMinutes += diffMinutes;
// //       }
// //    }

// //    return result;
// // }

// function createRunningHourMap(rows, todayStart, monthStart) {
//    const result = {};
//    const todayStartTime = new Date(todayStart).getTime();
//    const monthStartTime = new Date(monthStart).getTime();

//    for (let index = 0; index < rows.length - 1; index += 1) {
//       const current = rows[index];
//       const next = rows[index + 1];

//       const currentTime = new Date(current.timestamp).getTime();
//       const nextTime = new Date(next.timestamp).getTime();

//       if (!Number.isFinite(currentTime) || !Number.isFinite(nextTime)) {
//          continue;
//       }

//       const diffMinutes = (nextTime - currentTime) / 60000;

//       if (diffMinutes <= 0 || diffMinutes > MAX_INTERVAL_MINUTES) {
//          continue;
//       }

//       const inverters = parseData(current.inverters);

//       for (const [inverterKey, inverter] of Object.entries(inverters)) {
//          const power = num(inverter.AC_Active_Power);

//          if (power <= POWER_THRESHOLD_WATT) {
//             continue;
//          }

//          if (!result[inverterKey]) {
//             result[inverterKey] = {
//                todayMinutes: 0,
//                monthMinutes: 0
//             };
//          }

//          if (currentTime >= monthStartTime) {
//             result[inverterKey].monthMinutes += diffMinutes;
//          }

//          if (currentTime >= todayStartTime) {
//             result[inverterKey].todayMinutes += diffMinutes;
//          }
//       }
//    }

//    return result;
// }

// function getMonthRunningHours(inv = {}) {
//    return round(
//       inv.Running_Hours_Month ||
//       inv.runningHoursMonth ||
//       inv.Month_Running_Hours ||
//       0
//    );
// }

// function buildInverterCards({
//    currentInverters,
//    monthStartInverters,
//    runningHoursMap
// }) {
//    return getSortedInverters(currentInverters).map(([key, inv]) => {
//       const currentTotal = num(inv.kWh_Total_Active);
//       const monthStartTotal = num(monthStartInverters?.[key]?.kWh_Total_Active);

//       const liveKW = num(inv.AC_Active_Power) / 1000;
//       const todayGeneration = num(inv.kWh_Day_Active);
//       const monthGeneration = Math.max(0, currentTotal - monthStartTotal);

//       const running = runningHoursMap[key] || {
//          todayMinutes: 0
//       };

//       return {
//          key,
//          inverterNo: getInverterNo(key),
//          liveKW: round(liveKW),
//          todayGenerationKWh: round(todayGeneration),
//          monthGenerationKWh: round(monthGeneration),
//          lifetimeKWh: round(currentTotal),
//          runningHoursToday: round(running.todayMinutes / 60),
//          runningHoursMonth: round(running.monthMinutes / 60),
//          statusCode: inv.Status_Code ?? null,
//          status: liveKW > 0 ? "Running" : "Stopped",
//          percent: round(inv.percent),
//          ...getMpptAndStringData(inv)
//       };
//    });
// }

// function buildGroups(inverterCards) {
//    const groups = [];

//    for (let index = 0; index < inverterCards.length; index += GROUP_SIZE) {
//       const group = inverterCards.slice(index, index + GROUP_SIZE);

//       groups.push({
//          title: `Inverters ${index + 1}-${index + group.length}`,
//          inverters: group
//       });
//    }

//    return groups;
// }

// function buildSummary(inverterCards) {
//    const summary = inverterCards.reduce(
//       (acc, inverter) => {
//          acc.totalLiveKW += inverter.liveKW;
//          acc.totalTodayKWh += inverter.todayGenerationKWh;
//          acc.totalMonthKWh += inverter.monthGenerationKWh;
//          acc.totalLifetimeKWh += inverter.lifetimeKWh;
//          acc.totalRunningHoursToday += inverter.runningHoursToday;
//          acc.totalRunningHoursMonth += inverter.runningHoursMonth;
//          return acc;
//       },
//       {
//          totalLiveKW: 0,
//          totalTodayKWh: 0,
//          totalMonthKWh: 0,
//          totalLifetimeKWh: 0,
//          totalRunningHoursToday: 0,
//          totalRunningHoursMonth: 0
//       }
//    );

//    return {
//       totalLiveKW: round(summary.totalLiveKW),
//       totalTodayKWh: round(summary.totalTodayKWh),
//       totalMonthKWh: round(summary.totalMonthKWh),
//       totalLifetimeKWh: round(summary.totalLifetimeKWh),
//       totalRunningHoursToday: round(summary.totalRunningHoursToday),
//       totalRunningHoursMonth: round(summary.totalRunningHoursMonth),
//       inverterCount: inverterCards.length
//    };
// }

// function getEmptyResponse(site) {
//    return {
//       success: true,
//       loggerOnline: false,
//       siteName: site.siteName,
//       timestamp: null,
//       summary: {
//          totalLiveKW: 0,
//          totalTodayKWh: 0,
//          totalMonthKWh: 0,
//          totalLifetimeKWh: 0,
//          totalRunningHoursToday: 0,
//          totalRunningHoursMonth: 0,
//          inverterCount: 0
//       },
//       groups: []
//    };
// }

// exports.getInverterLive = async (siteId) => {
//    try {
//       const site = getSite(siteId);

//       const latestRow = await getLatestRow(site);

//       if (!latestRow) {
//          return getEmptyResponse(site);
//       }

//       const latestTimestamp = latestRow.timestamp;
//       const monthStart = getStartOfMonthUTC(latestTimestamp);
//       const todayStart = getStartOfDayUTC(latestTimestamp);

//       const monthRows = await getRowsBetween(
//          site,
//          monthStart,
//          latestTimestamp
//       );

//       const rows = monthRows.length ? monthRows : [latestRow];

//       const currentInverters = parseData(latestRow.inverters);
//       const monthStartInverters = parseData(rows[0].inverters);

//       const runningHoursMap = createRunningHourMap(
//          rows,
//          todayStart,
//          monthStart
//       );

//       const inverterCards = buildInverterCards({
//          currentInverters,
//          monthStartInverters,
//          runningHoursMap
//       });

//       return {
//          success: true,
//          loggerOnline: isLoggerOnline(latestTimestamp),
//          siteName: site.siteName,
//          timestamp: latestTimestamp,
//          summary: buildSummary(inverterCards),
//          groups: buildGroups(inverterCards),
//       };
//    } catch (error) {
//       return {
//          success: false,
//          message: error.message || "Inverter live service error"
//       };
//    }
// };


const dynamoDB = require("../aws/dynamodb");
const { QueryCommand } = require("@aws-sdk/lib-dynamodb");
const sites = require("../constants/sites");

const GROUP_SIZE = 10;
const POWER_THRESHOLD_WATT = 100;
const MAX_INTERVAL_MINUTES = 10;
const LOGGER_ONLINE_MINUTES = 15;

function num(value) {
   const number = Number(value);
   return Number.isFinite(number) ? number : 0;
}

function round(value, digits = 2) {
   return Number(num(value).toFixed(digits));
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

function getSite(siteId) {
   const site = sites[siteId];

   if (!site) {
      const error = new Error("Invalid Site");
      error.statusCode = 404;
      throw error;
   }

   return site;
}

function getInverterNo(key) {
   const match = String(key || "").match(/\d+/);
   return match ? Number(match[0]) : 0;
}

function getSortedInverters(inverters = {}) {
   return Object.entries(inverters).sort(
      ([a], [b]) => getInverterNo(a) - getInverterNo(b)
   );
}

function getStartOfMonthUTC(timestamp) {
   const date = new Date(timestamp);

   return new Date(
      Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), 1, 0, 0, 0, 0)
   ).toISOString();
}

function getStartOfDayUTC(timestamp) {
   const date = new Date(timestamp);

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

function isLoggerOnline(timestamp) {
   if (!timestamp) return false;

   const diffMinutes =
      (Date.now() - new Date(timestamp).getTime()) / 60000;

   return diffMinutes <= LOGGER_ONLINE_MINUTES;
}

async function queryRows({
   site,
   start,
   end,
   scanForward = true,
   limit,
   readAllPages = false
}) {
   const rows = [];
   let lastKey;

   do {
      const result = await dynamoDB.send(
         new QueryCommand({
            TableName: site.tableName,
            KeyConditionExpression:
               end
                  ? "deviceId = :deviceId AND #ts BETWEEN :start AND :end"
                  : "deviceId = :deviceId",
            ExpressionAttributeNames: {
               "#ts": "timestamp"
            },
            ExpressionAttributeValues: end
               ? {
                    ":deviceId": site.deviceId,
                    ":start": start,
                    ":end": end
                 }
               : {
                    ":deviceId": site.deviceId
                 },
            ProjectionExpression: "#ts, inverters",
            ScanIndexForward: scanForward,
            Limit: limit,
            ExclusiveStartKey: lastKey
         })
      );

      rows.push(...(result.Items || []));

      lastKey =
         readAllPages && !limit
            ? result.LastEvaluatedKey
            : undefined;
   } while (lastKey);

   return rows;
}

async function getLatestRow(site) {
   const rows = await queryRows({
      site,
      scanForward: false,
      limit: 1
   });

   return rows[0] || null;
}

async function getFirstRowBetween(site, start, end) {
   const rows = await queryRows({
      site,
      start,
      end,
      scanForward: true,
      limit: 1
   });

   return rows[0] || null;
}

async function getTodayRows(site, start, end) {
   return queryRows({
      site,
      start,
      end,
      scanForward: true,
      readAllPages: true
   });
}

function getMpptAndStringData(inv = {}) {
   return {
      mppt1Voltage: round(inv.DC_Voltage_1 || inv.MPPT_1_Voltage),
      mppt2Voltage: round(inv.DC_Voltage_2 || inv.MPPT_2_Voltage),
      mppt3Voltage: round(inv.DC_Voltage_3 || inv.MPPT_3_Voltage),

      stringCurrents: {
         string1: round(inv.DC_Current_1 || inv.Current_String_1),
         string2: round(inv.DC_Current_2 || inv.Current_String_2),
         string3: round(inv.DC_Current_3 || inv.Current_String_3),
         string4: round(inv.DC_Current_4 || inv.Current_String_4),
         string5: round(inv.DC_Current_5 || inv.Current_String_5),
         string6: round(inv.DC_Current_6 || inv.Current_String_6),
         string7: round(inv.DC_Current_7 || inv.Current_String_7),
         string8: round(inv.DC_Current_8 || inv.Current_String_8),
         string9: round(inv.DC_Current_9 || inv.Current_String_9),
         string10: round(inv.DC_Current_10 || inv.Current_String_10),
         string11: round(inv.DC_Current_11 || inv.Current_String_11),
         string12: round(inv.DC_Current_12 || inv.Current_String_12)
      }
   };
}


      // WithOut Monthruningn hour
      // ==========================
// function createRunningHourMap(rows) {
//    const result = {};

//    for (let index = 0; index < rows.length - 1; index += 1) {
//       const current = rows[index];
//       const next = rows[index + 1];

//       const currentTime = new Date(current.timestamp).getTime();
//       const nextTime = new Date(next.timestamp).getTime();

//       if (!Number.isFinite(currentTime) || !Number.isFinite(nextTime)) {
//          continue;
//       }

//       const diffMinutes = (nextTime - currentTime) / 60000;

//       if (diffMinutes <= 0 || diffMinutes > MAX_INTERVAL_MINUTES) {
//          continue;
//       }

//       const inverters = parseData(current.inverters);

//       for (const [inverterKey, inverter] of Object.entries(inverters)) {
//          const power = num(inverter.AC_Active_Power);

//          if (power <= POWER_THRESHOLD_WATT) {
//             continue;
//          }

//          if (!result[inverterKey]) {
//             result[inverterKey] = {
//                todayMinutes: 0
//             };
//          }

//          result[inverterKey].todayMinutes += diffMinutes;
//       }
//    }

//    return result;
// }

function createRunningHourMap(rows, todayStart, monthStart) {
   const result = {};
   const todayStartTime = new Date(todayStart).getTime();
   const monthStartTime = new Date(monthStart).getTime();

   for (let index = 0; index < rows.length - 1; index += 1) {
      const current = rows[index];
      const next = rows[index + 1];

      const currentTime = new Date(current.timestamp).getTime();
      const nextTime = new Date(next.timestamp).getTime();

      if (!Number.isFinite(currentTime) || !Number.isFinite(nextTime)) {
         continue;
      }

      const diffMinutes = (nextTime - currentTime) / 60000;

      if (diffMinutes <= 0 || diffMinutes > MAX_INTERVAL_MINUTES) {
         continue;
      }

      const inverters = parseData(current.inverters);

      for (const [inverterKey, inverter] of Object.entries(inverters)) {
         const power = num(inverter.AC_Active_Power);

         if (power <= POWER_THRESHOLD_WATT) {
            continue;
         }

         if (!result[inverterKey]) {
            result[inverterKey] = {
               todayMinutes: 0,
               monthMinutes: 0
            };
         }

         if (currentTime >= monthStartTime) {
            result[inverterKey].monthMinutes += diffMinutes;
         }

         if (currentTime >= todayStartTime) {
            result[inverterKey].todayMinutes += diffMinutes;
         }
      }
   }

   return result;
}

function getMonthRunningHours(inv = {}) {
   return round(
      inv.Running_Hours_Month ||
      inv.runningHoursMonth ||
      inv.Month_Running_Hours ||
      inv.monthRunningHours ||
      inv.Month_Run_Hours ||
      inv.Run_Hours_Month ||
      0
   );
}


      // WithOut Monthruningn hour
      // ==========================

function buildInverterCards({
   currentInverters,
   monthStartInverters,
   runningHoursMap
}) {
   return getSortedInverters(currentInverters).map(([key, inv]) => {
      const currentTotal = num(inv.kWh_Total_Active);
      const monthStartTotal = num(monthStartInverters?.[key]?.kWh_Total_Active);

      const liveKW = num(inv.AC_Active_Power) / 1000;
      const todayGeneration = num(inv.kWh_Day_Active);
      const monthGeneration = Math.max(0, currentTotal - monthStartTotal);
      // WithOut Monthruningn hour
      // ==========================

      // const running = runningHoursMap[key] || {
      //    todayMinutes: 0
      // };


      const running = runningHoursMap[key] || {
   todayMinutes: 0,
   monthMinutes: 0
};

      return {
         key,
         inverterNo: getInverterNo(key),
         liveKW: round(liveKW),
         todayGenerationKWh: round(todayGeneration),
         monthGenerationKWh: round(monthGeneration),
         lifetimeKWh: round(currentTotal),
         runningHoursToday: round(running.todayMinutes / 60),
         // runningHoursMonth: getMonthRunningHours(inv),
         runningHoursMonth: round(running.monthMinutes / 60),
         statusCode: inv.Status_Code ?? null,
         status: liveKW > 0 ? "Running" : "Stopped",
         percent: round(inv.percent),
         ...getMpptAndStringData(inv)
      };
   });
}

function buildGroups(inverterCards) {
   const groups = [];

   for (let index = 0; index < inverterCards.length; index += GROUP_SIZE) {
      const group = inverterCards.slice(index, index + GROUP_SIZE);

      groups.push({
         title: `Inverters ${index + 1}-${index + group.length}`,
         inverters: group
      });
   }

   return groups;
}

function buildSummary(inverterCards) {
   const summary = inverterCards.reduce(
      (acc, inverter) => {
         acc.totalLiveKW += inverter.liveKW;
         acc.totalTodayKWh += inverter.todayGenerationKWh;
         acc.totalMonthKWh += inverter.monthGenerationKWh;
         acc.totalLifetimeKWh += inverter.lifetimeKWh;
         acc.totalRunningHoursToday += inverter.runningHoursToday;
         acc.totalRunningHoursMonth += inverter.runningHoursMonth;
         return acc;
      },
      {
         totalLiveKW: 0,
         totalTodayKWh: 0,
         totalMonthKWh: 0,
         totalLifetimeKWh: 0,
         totalRunningHoursToday: 0,
         totalRunningHoursMonth: 0
      }
   );

   return {
      totalLiveKW: round(summary.totalLiveKW),
      totalTodayKWh: round(summary.totalTodayKWh),
      totalMonthKWh: round(summary.totalMonthKWh),
      totalLifetimeKWh: round(summary.totalLifetimeKWh),
      totalRunningHoursToday: round(summary.totalRunningHoursToday),
      totalRunningHoursMonth: round(summary.totalRunningHoursMonth),
      inverterCount: inverterCards.length
   };
}

function buildInverterHistory(rows = []) {
   return rows.map((row) => ({
      timestamp: row.timestamp,
      inverters: parseData(row.inverters)
   }));
}

function getEmptyResponse(site) {
   return {
      success: true,
      loggerOnline: false,
      siteName: site.siteName,
      timestamp: null,
      summary: {
         totalLiveKW: 0,
         totalTodayKWh: 0,
         totalMonthKWh: 0,
         totalLifetimeKWh: 0,
         totalRunningHoursToday: 0,
         totalRunningHoursMonth: 0,
         inverterCount: 0
      },
      groups: [],
      history: []
   };
}

exports.getInverterLive = async (siteId) => {
   try {
      const site = getSite(siteId);

      const latestRow = await getLatestRow(site);

      if (!latestRow) {
         return getEmptyResponse(site);
      }

      const latestTimestamp = latestRow.timestamp;
      const monthStart = getStartOfMonthUTC(latestTimestamp);
      const todayStart = getStartOfDayUTC(latestTimestamp);

      // WithOut Monthruningn hour
      // ==========================
      // const [monthStartRow, todayRows] = await Promise.all([
      //    getFirstRowBetween(site, monthStart, latestTimestamp),
      //    getTodayRows(site, todayStart, latestTimestamp)
      // ]);

      // const historyRows = todayRows.length ? todayRows : [latestRow];

      // const currentInverters = parseData(latestRow.inverters);
      // const monthStartInverters = parseData(
      //    monthStartRow?.inverters || latestRow.inverters
      // );

      // const runningHoursMap = createRunningHourMap(historyRows);


      const [monthStartRow, todayRows, monthRows] = await Promise.all([
   getFirstRowBetween(site, monthStart, latestTimestamp),
   getTodayRows(site, todayStart, latestTimestamp),
   getTodayRows(site, monthStart, latestTimestamp)
]);

// const historyRows = todayRows.length ? todayRows : [latestRow];
const runningRows = monthRows.length ? monthRows : historyRows;

const currentInverters = parseData(latestRow.inverters);
const monthStartInverters = parseData(
   monthStartRow?.inverters || latestRow.inverters
);

const runningHoursMap = createRunningHourMap(
   runningRows,
   todayStart,
   monthStart
);

      const inverterCards = buildInverterCards({
         currentInverters,
         monthStartInverters,
         runningHoursMap
      });

      return {
         success: true,
         loggerOnline: isLoggerOnline(latestTimestamp),
         siteName: site.siteName,
         timestamp: latestTimestamp,
         summary: buildSummary(inverterCards),
         groups: buildGroups(inverterCards),
         // history: buildInverterHistory(historyRows)
      };
   } catch (error) {
      return {
         success: false,
         message: error.message || "Inverter live service error"
      };
   }
};