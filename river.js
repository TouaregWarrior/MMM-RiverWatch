"use strict";
const root = "https://environment.data.gov.uk/flood-monitoring/id/";
async function request(path) {
  const res = await fetch(root + path, {signal: AbortSignal.timeout(30000)});
  if (!res.ok) throw Error("EA HTTP " + res.status);
  const {items} = await res.json();
  if (path.startsWith("stations/")) return items;
  if (!Array.isArray(items)) throw Error("Unexpected EA response");
  return items;
}

function reading(items, now) {
  const list = items.map(x => ({t: Date.parse(x.dateTime), v: x.value}))
    .filter(x => Number.isFinite(x.v) && x.t <= now + 60000)
    .sort((a,b) => b.t-a.t);
  const last = list[0];
  if (!last) return {};
  const prev = list.find(x => last.t-x.t >= 3600000);
  const delta = prev && last.t-prev.t <= 4500000 ?
    Math.round((last.v-prev.v)*1000)/10 : null;
  return {...last, delta};
}

function stations(items, lat, lon, radius) {
  const rad = Math.PI/180;
  return items.flatMap(s => {
    const m = [s.measures].flat().find(x => x?.parameter === "level" &&
      x.qualifier === "Stage" && ["m","mASD","mAOD"].includes(x.unitName));
    const id = m?.["@id"]?.split("/").pop();
    if (!id || !/^[\w.-]+$/.test(id) || !s.riverName || /retired|closed/i.test(s.status)) return [];
    const d = 12742*Math.asin(Math.sqrt(Math.sin((s.lat-lat)*rad/2)**2 +
      Math.cos(lat*rad)*Math.cos(s.lat*rad)*Math.sin((s.long-lon)*rad/2)**2));
    return d <= radius ? [{id,d,ref:s["@id"]?.split("/").pop(),station:String(s.label || s.stationReference),
      river:String(s.riverName),unit:m.unitName}] : [];
  }).sort((a,b) => a.d-b.d);
}

const ranges = new Map();
async function typicalRange(ref,get) {
  if (!ref || !/^[a-zA-Z0-9_-]+$/.test(ref)) return null;
  const cached = ranges.get(ref);
  if (cached && cached.expires > Date.now()) return cached.range;
  const detail = await get("stations/"+ref);
  const scale = (Array.isArray(detail) ? detail[0] : detail)?.stageScale;
  const low = scale?.typicalRangeLow, high = scale?.typicalRangeHigh;
  const range = Number.isFinite(low) && Number.isFinite(high) && low < high ? {low,high} : null;
  ranges.set(ref,{range, expires:Date.now()+86400000});
  return range;
}

async function report(c, get=request) {
  const {latitude:lat,longitude:lon,radius,maxStations:n} = c;
  if (![lat,lon,radius].every(Number.isFinite) || Math.abs(lat)>90 || Math.abs(lon)>180 ||
      radius<1 || radius>100 || !Number.isInteger(n) || n<1 || n>10)
    return {error:"Check location, radius and maxStations"};
  const query = "?lat="+lat+"&long="+lon+"&dist="+radius;
  const alerts = async () => {
    const data = await get("floods"+query);
    if (data.some(a => ![1,2,3,4].includes(+a.severityLevel))) throw Error("Invalid severity");
    return data.filter(a => +a.severityLevel < 4).sort((a,b)=>a.severityLevel-b.severityLevel)
      .map(a => ({level:+a.severityLevel, area:a.description || a.floodAreaID || "Local area"}));
  };
  const levels = async () => {
    const nearby = stations(await get("stations"+query+"&parameter=level&qualifier=Stage"),lat,lon,radius);
    return Promise.all(nearby.filter(s => c.includeCanalsAndDrains || !/\b(canal|drain)\b/i.test(s.river))
      .filter(s => !c.riverNames?.length || c.riverNames.includes(s.river)).slice(0,n).map(async s => {
      try {
        const [values,range] = await Promise.all([
          get("measures/"+s.id+"/readings?_sorted&_limit=12"),
          c.showTypicalRange === false ? null : typicalRange(s.ref,get).catch(()=>null)
        ]);
        return {...s,range,...reading(values,Date.now())};
      } catch { return s; }
    }));
  };
  const [warnings,rows] = await Promise.allSettled([alerts(),levels()]);
  return {warnings:warnings.value ?? null,rows:rows.value ?? null,time:Date.now()};
}
module.exports = {report,reading,stations};
