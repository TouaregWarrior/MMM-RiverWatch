const test = require("node:test");
const assert = require("node:assert/strict");
const {report, reading, stations} = require("./river");
const c={latitude:53,longitude:-1,radius:10,maxStations:2};
const station={riverName:"Don",label:"Gauge",lat:53,long:-1,measures:[
  {parameter:"level",qualifier:"Stage",unitName:"mASD","@id":"http://example.com/id/measures/abc"}]};
const now=Date.now();
const sample=(minutes,value)=>({dateTime:new Date(now-minutes*60000).toISOString(),value});
test("hourly change ignores missing and invalid values",()=>{
  for(const [v,d] of [[1.012,1.2],[0.98,-2],[1,0]]) {
    assert.equal(reading([sample(60,1),sample(0,v),sample(0,null)],now).delta,d);
  }
  assert.equal(reading([sample(0,1),sample(90,2)],now).delta,null);
});
test("exclude distant gauges and non-stage measures",()=>{
  assert.deepEqual(stations([station,{...station,lat:54},{...station,measures:[]}],53,-1,10).map(s=>s.id),["abc"]);
});
test("warnings sorted, withdrawn excluded even during station outage",async()=>{
  const r=await report(c,async p=>{if(p.startsWith("stations")) throw Error();return [4,3,1,2].map(severityLevel=>({severityLevel}));});
  assert.equal(r.rows,null);
  assert.deepEqual(r.warnings.map(w=>w.level),[1,2,3]);
});
test("failed alerts remain unknown while levels work",async()=>{
  const r=await report(c,async p=>{if(p.startsWith("floods")) throw Error();return p.startsWith("stations")?[station]:[sample(0,0)];});
  assert.equal(r.warnings,null);
  assert.equal(r.rows[0].v,0);
});
test("empty results and invalid settings",async()=>{
  assert.deepEqual((await report(c,async()=>[])).warnings,[]);
  assert.ok((await report({...c,radius:-1})).error);
});
test("typical ranges accept zero and cache valid metadata",async()=>{
  let calls=0;
  const get=async p=>{
    if(p.startsWith("stations/")) {
      calls++;
      return {stageScale:{typicalRangeLow:0,typicalRangeHigh:1}};
    }
    if(p.startsWith("stations?")) return [{...station,"@id":"https://example.com/stations/A1"}];
    return p.startsWith("floods") ? [] : [sample(0,0.4)];
  };
  for(let i=0;i<2;i++) assert.deepEqual((await report(c,get)).rows[0].range,{low:0,high:1});
  assert.equal((await report({...c,showTypicalRange:false},get)).rows[0].range,null);
  assert.equal(calls,1);
});
test("broken or incomplete range leaves the reading intact",async()=>{
  for(const id of ["A2","A3"]) {
    const r=await report(c,async p=>{
      if(p.startsWith("stations/")) {
        if(id==="A2") throw Error();
        return {stageScale:{typicalRangeHigh:1}};
      }
      if(p.startsWith("stations?")) return [{...station,"@id":"https://example.com/stations/"+id}];
      return p.startsWith("floods") ? [] : [sample(0,0.4)];
    });
    assert.equal(r.rows[0].range,null);
    assert.equal(r.rows[0].v,0.4);
  }
});
