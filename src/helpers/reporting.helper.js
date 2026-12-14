// function parseJsonObject(value) {
//   if (!value) return {};
//   if (typeof value === "object") return value;

//   try {
//     const parsed = JSON.parse(value);
//     return parsed && typeof parsed === "object" ? parsed : {};
//   } catch {
//     return {};
//   }
// }

// function toNumber(value) {
//   const number = Number(value);
//   return Number.isFinite(number) ? number : 0;
// }

// function round(value, digits = 3) {
//   return Number(toNumber(value).toFixed(digits));
// }

// function normalize(value) {
//   return String(value || "").toLowerCase().replace(/[^a-z0-9]/g, "");
// }

// function readMetric(source, names, fallback = "") {
//   const expected = names.map(normalize);
//   for (const [key, value] of Object.entries(source || {})) {
//     if (expected.includes(normalize(key))) return value;
//   }
//   return fallback;
// }

// function normalizeDate(value) {
//   const text = String(value || "").trim();
//   if (!text) return new Date().toISOString().slice(0, 10);

//   const yyyyMmDd = text.match(/^(\d{4})-(\d{2})-(\d{2})$/);
//   if (yyyyMmDd) return text;

//   const ddMmYyyy = text.match(/^(\d{2})-(\d{2})-(\d{4})$/);
//   if (ddMmYyyy) return `${ddMmYyyy[3]}-${ddMmYyyy[2]}-${ddMmYyyy[1]}`;

//   const parsed = new Date(text);
//   if (!Number.isNaN(parsed.getTime())) return parsed.toISOString().slice(0, 10);

//   return new Date().toISOString().slice(0, 10);
// }

// function normalizePart(value, fallback, max) {
//   if (value === undefined || value === null || value === "") return fallback;
//   const number = Number(value);
//   if (!Number.isFinite(number)) return fallback;
//   return String(Math.min(Math.max(number, 0), max)).padStart(2, "0");
// }

// function parseRecord(row = {}) {
//   return {
//     ...row,
//     inverters: parseJsonObject(row.inverters),
//     meters: parseJsonObject(row.meters),
//     sensors: parseJsonObject(row.sensors),
//     plants: parseJsonObject(row.plants)
//   };
// }

// function getDateTimeRange(period = {}) {
//   // const startDate = period.startDate || new Date().toISOString().slice(0, 10);
//   // const endDate = period.endDate || startDate;
//   // const startHour = String(period.startHour || "00").padStart(2, "0");
//   // const startMinute = String(period.startMinute || "00").padStart(2, "0");
//   // const endHour = String(period.endHour || "23").padStart(2, "0");
//   // const endMinute = String(period.endMinute || "59").padStart(2, "0");
//   const startDate = normalizeDate(period.startDate);
//   const endDate = normalizeDate(period.endDate || startDate);
//   const startHour = normalizePart(period.startHour, "00", 23);
//   const startMinute = normalizePart(period.startMinute, "00", 59);
//   const endHour = normalizePart(period.endHour, "23", 23);
//   const endMinute = normalizePart(period.endMinute, "59", 59);

//   const start = new Date(`${startDate}T${startHour}:${startMinute}:00.000+05:30`).toISOString();
//   const end = new Date(`${endDate}T${endHour}:${endMinute}:59.999+05:30`).toISOString();

//   return {
//     // start: `${startDate}T${startHour}:${startMinute}:00.000Z`,
//     // end: `${endDate}T${endHour}:${endMinute}:59.999Z`,
//     start,
//     end,
//     startDate,
//     endDate
//   };
// }

// function intervalToMinutes(interval = "1 minute") {
//   const amount = Number(String(interval).match(/\d+/)?.[0] || 1);
//   if (String(interval).toLowerCase().includes("hour")) return amount * 60;
//   if (String(interval).toLowerCase().includes("day")) return amount * 1440;
//   return amount;
// }

// function sampleRows(rows, interval) {
//   const minutes = Math.max(1, intervalToMinutes(interval));
//   const gap = minutes * 60 * 1000;
//   const output = [];
//   let nextTimestamp = 0;

//   for (const row of rows) {
//     const timestamp = new Date(row.timestamp).getTime();
//     if (!Number.isFinite(timestamp)) continue;
//     if (timestamp >= nextTimestamp) {
//       output.push(row);
//       nextTimestamp = timestamp + gap;
//     }
//   }

//   return output;
// }

// function flattenVariables(record) {
//   const names = new Set(["_latest_timestamp"]);

//   for (const [inverterKey, inverter] of Object.entries(record.inverters || {})) {
//     for (const metric of Object.keys(inverter || {})) names.add(`${inverterKey}_${metric}`);
//   }
//   for (const [meterKey, meter] of Object.entries(record.meters || {})) {
//     for (const metric of Object.keys(meter || {})) names.add(`${meterKey}_${metric}`);
//   }
//   for (const [sensorKey, sensor] of Object.entries(record.sensors || {})) {
//     for (const metric of Object.keys(sensor || {})) names.add(`${sensorKey}_${metric}`);
//   }
//   for (const [plantKey, plant] of Object.entries(record.plants || {})) {
//     for (const metric of Object.keys(plant || {})) names.add(`${plantKey}_${metric}`);
//   }

//   return Array.from(names);
// }

// function getVariableValue(record, variable) {
//   if (variable === "_latest_timestamp") return record.timestamp || "";

//   if (record.inverters[variable]) return round(readMetric(record.inverters[variable], ["AC_Active_Power"], ""));
//   if (record.meters[variable]) return round(readMetric(record.meters[variable], ["AC_Active_Power"], ""));
//   if (record.sensors[variable]) return round(readMetric(record.sensors[variable], ["AC_Active_Power"], ""));
//   if (record.plants[variable]) return round(readMetric(record.plants[variable], ["AC_Active_Power", "generation", "kWh_Day_Active"], ""));
 

//   const parts = variable.split("_");
//   if (parts.length >= 3) {
//     const prefix = `${parts[0]}_${parts[1]}`;
//     const metric = parts.slice(2).join("_");
//     if (record.inverters[prefix]) return round(readMetric(record.inverters[prefix], [metric], ""));
//     if (record.meters[prefix]) return round(readMetric(record.meters[prefix], [metric], ""));
//     if (record.sensors[prefix]) return round(readMetric(record.sensors[prefix], [metric], ""));
//     if (record.plants[prefix]) return round(readMetric(record.plants[prefix], [metric], ""));
//   }

//   for (const source of [
//     ...Object.values(record.inverters || {}),
//     ...Object.values(record.meters || {}),
//     // ...Object.values(record.sensors || {})
    

//     ...Object.values(record.sensors || {}),
//     ...Object.values(record.plants || {})
//   ]) {
//     const value = readMetric(source, [variable], null);
//     if (value !== null) return round(value);
//   }

//   return "";
// }

// module.exports = {
//   parseRecord,
//   getDateTimeRange,
//   sampleRows,
//   flattenVariables,
//   getVariableValue
// };
function parseJsonObject(value) {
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

function round(value, digits = 3) {
  return Number(toNumber(value).toFixed(digits));
}

function normalize(value) {
  return String(value || "").toLowerCase().replace(/[^a-z0-9]/g, "");
}

function readMetric(source, names, fallback = "") {
  const expected = names.map(normalize);
  for (const [key, value] of Object.entries(source || {})) {
    if (expected.includes(normalize(key))) return value;
  }
  return fallback;
}

function normalizeDate(value) {
  const text = String(value || "").trim();
  if (!text) return new Date().toISOString().slice(0, 10);

  const yyyyMmDd = text.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (yyyyMmDd) return text;

  const ddMmYyyy = text.match(/^(\d{2})-(\d{2})-(\d{4})$/);
  if (ddMmYyyy) return `${ddMmYyyy[3]}-${ddMmYyyy[2]}-${ddMmYyyy[1]}`;

  const parsed = new Date(text);
  if (!Number.isNaN(parsed.getTime())) return parsed.toISOString().slice(0, 10);

  return new Date().toISOString().slice(0, 10);
}

function normalizePart(value, fallback, max) {
  if (value === undefined || value === null || value === "") return fallback;
  const number = Number(value);
  if (!Number.isFinite(number)) return fallback;
  return String(Math.min(Math.max(number, 0), max)).padStart(2, "0");
}

function parseRecord(row = {}) {
  return {
    ...row,
    inverters: parseJsonObject(row.inverters),
    meters: parseJsonObject(row.meters),
    sensors: parseJsonObject(row.sensors),
    plants: parseJsonObject(row.plants)
  };
}

function getDateTimeRange(period = {}) {
  const startDate = normalizeDate(period.startDate);
  const endDate = normalizeDate(period.endDate || startDate);
  const startHour = normalizePart(period.startHour, "00", 23);
  const startMinute = normalizePart(period.startMinute, "00", 59);
  const endHour = normalizePart(period.endHour, "23", 23);
  const endMinute = normalizePart(period.endMinute, "59", 59);

  return {
    start: new Date(`${startDate}T${startHour}:${startMinute}:00.000+05:30`).toISOString(),
    end: new Date(`${endDate}T${endHour}:${endMinute}:59.999+05:30`).toISOString(),
    startDate,
    endDate
  };
}

function intervalToMinutes(interval = "1 minute") {
  const amount = Number(String(interval).match(/\d+/)?.[0] || 1);
  if (String(interval).toLowerCase().includes("hour")) return amount * 60;
  if (String(interval).toLowerCase().includes("day")) return amount * 1440;
  return amount;
}

function sampleRows(rows, interval) {
  const minutes = Math.max(1, intervalToMinutes(interval));
  const gap = minutes * 60 * 1000;
  const output = [];
  let nextTimestamp = 0;

  for (const row of rows) {
    const timestamp = new Date(row.timestamp).getTime();
    if (!Number.isFinite(timestamp)) continue;
    if (timestamp >= nextTimestamp) {
      output.push(row);
      nextTimestamp = timestamp + gap;
    }
  }

  return output;
}

function sumInverters(inverters = {}, metric) {
  return Object.values(inverters || {}).reduce((total, inverter) => {
    return total + toNumber(readMetric(inverter, [metric], 0));
  }, 0);
}

function getDerivedValue(record, variable, context = {}) {
  const currentSolarTotal = sumInverters(record.inverters, "kWh_Total_Active");
  const dayStartSolarTotal = sumInverters(context.dayStartInverters, "kWh_Total_Active");
  const monthStartSolarTotal = sumInverters(context.monthStartInverters, "kWh_Total_Active");
  const solarPlantLive = sumInverters(record.inverters, "AC_Active_Power") / 1000;
  const todayGeneration = Math.max(0, currentSolarTotal - dayStartSolarTotal);
  const monthGeneration = Math.max(0, currentSolarTotal - monthStartSolarTotal);

  const values = {
    solarPlantLive,
    "solar-live": solarPlantLive,
    Solar_Plant: solarPlantLive,
    lifetime: currentSolarTotal,
    "generation-life": currentSolarTotal,
    solarGenerationToday: todayGeneration,
    "generation-today": todayGeneration,
    monthlySolarGeneration: monthGeneration,
    "generation-month": monthGeneration
  };

  if (!Object.prototype.hasOwnProperty.call(values, variable)) return null;
  return round(values[variable], 2);
}

function flattenVariables(record) {
  const names = new Set([
    "_latest_timestamp",
    "solarPlantLive",
    "solarGenerationToday",
    "monthlySolarGeneration",
    "lifetime"
  ]);

  for (const [inverterKey, inverter] of Object.entries(record.inverters || {})) {
    for (const metric of Object.keys(inverter || {})) names.add(`${inverterKey}_${metric}`);
  }
  for (const [meterKey, meter] of Object.entries(record.meters || {})) {
    for (const metric of Object.keys(meter || {})) names.add(`${meterKey}_${metric}`);
  }
  for (const [sensorKey, sensor] of Object.entries(record.sensors || {})) {
    for (const metric of Object.keys(sensor || {})) names.add(`${sensorKey}_${metric}`);
  }
  for (const [plantKey, plant] of Object.entries(record.plants || {})) {
    for (const metric of Object.keys(plant || {})) names.add(`${plantKey}_${metric}`);
  }

  return Array.from(names);
}

function getVariableValue(record, variable, context = {}) {
  if (variable === "_latest_timestamp") return record.timestamp || "";

  const derivedValue = getDerivedValue(record, variable, context);
  if (derivedValue !== null) return derivedValue;

  if (record.inverters[variable]) return round(readMetric(record.inverters[variable], ["AC_Active_Power"], ""));
  if (record.meters[variable]) return round(readMetric(record.meters[variable], ["AC_Active_Power"], ""));
  if (record.sensors[variable]) return round(readMetric(record.sensors[variable], ["AC_Active_Power"], ""));
  if (record.plants[variable]) return round(readMetric(record.plants[variable], ["AC_Active_Power", "generation", "kWh_Day_Active"], ""));

  const parts = variable.split("_");
  if (parts.length >= 3) {
    const prefix = `${parts[0]}_${parts[1]}`;
    const metric = parts.slice(2).join("_");
    if (record.inverters[prefix]) return round(readMetric(record.inverters[prefix], [metric], ""));
    if (record.meters[prefix]) return round(readMetric(record.meters[prefix], [metric], ""));
    if (record.sensors[prefix]) return round(readMetric(record.sensors[prefix], [metric], ""));
    if (record.plants[prefix]) return round(readMetric(record.plants[prefix], [metric], ""));
  }

  for (const source of [
    ...Object.values(record.inverters || {}),
    ...Object.values(record.meters || {}),
    ...Object.values(record.sensors || {}),
    ...Object.values(record.plants || {})
  ]) {
    const value = readMetric(source, [variable], null);
    if (value !== null) return round(value);
  }

  return "";
}

module.exports = {
  parseRecord,
  getDateTimeRange,
  sampleRows,
  flattenVariables,
  getVariableValue
};
