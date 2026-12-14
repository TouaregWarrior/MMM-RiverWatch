Module.register("MMM-RiverWatch", {
  defaults: {
    latitude:53.5228, longitude:-1.1285, radius:15, maxStations:4, riverNames:[], includeCanalsAndDrains:false,
    updateInterval:900000, width:"350px", showColumnHeaders:true,
    showUpdateTime:true, showReadingTime:false, useColors:true, showTypicalRange:true
  },
  getStyles() { return ["MMM-RiverWatch.css"]; },
  start() {
    this.period = Math.min(3600000,Math.max(300000,Number(this.config.updateInterval)||900000));
    this.resume();
  },
  suspend() { clearInterval(this.timer); clearTimeout(this.deadline); },
  resume() {
    this.suspend();
    const refresh = () => {
      this.deadline = setTimeout(() => {
        this.result = {error:"Levels and flood warnings unavailable"};
        this.updateDom(0);
      },70000);
      this.sendSocketNotification("RW_GET",{id:this.identifier,config:this.config});
    };
    refresh();
    this.timer = setInterval(refresh,this.period);
  },
  socketNotificationReceived(type,payload) {
    if (type !== "RW_REPORT" || payload.id !== this.identifier) return;
    clearTimeout(this.deadline);
    this.result = payload.data;
    this.updateDom(0);
  },
  getHeader() {
    const t = this.result?.time;
    return (this.data.header || "River Watch") + (t && this.config.showUpdateTime ?
      " ("+new Date(t).toLocaleTimeString("en-GB")+")" : "");
  },
  getDom() {
    const c = this.config, data = this.result;
    const root = document.createElement("div");
    root.className = "rw"+(c.useColors ? " colour":"");
    root.style.width = c.width;
    function add(parent,cls,value="") {
      const el = document.createElement("div");
      el.className = cls;
      el.textContent = value;
      parent.appendChild(el);
      return el;
    }
    if (!data || data.error) {
      add(root,"note",data?.error || "Checking river levels and flood warnings…");
      return root;
    }
    if (!data.rows) add(root,"note","River levels unavailable");
    else if (!data.rows.length) add(root,"note","No river gauges found within "+c.radius+" km");
    else {
      if (c.showColumnHeaders) {
        const head = add(root,"line labels");
        ["River / station","Level","1h change"].forEach(x=>add(head,"",x));
      }
      for (const s of data.rows) {
        const row = add(root,"line");
        const name = add(row,"name",s.river);
        const age = Math.floor((Date.now()-s.t)/60000);
        const stale = age >= 180;
        const stamp = c.showReadingTime && s.t ? " · "+new Date(s.t).toLocaleTimeString("en-GB",{hour:"2-digit",minute:"2-digit"}) : "";
        const meta = add(name,"rw-station");
        add(meta,"rw-label",s.station).title = s.station;
        if (stamp) add(meta,"rw-time",stamp);
        const level = add(row,stale?"old":"",s.t ? s.v.toFixed(2)+" m":"—");
        level.title = s.unit;
        if (c.showTypicalRange && s.t && !stale) {
          const r = s.range;
          const state = !r ? "Unknown" : s.v < r.low ? "Below" : s.v > r.high ? "Above" : "Typical";
          add(level,"rw-range rw-"+state,state);
          if (r) level.title = "Typical range "+r.low+"–"+r.high+" m";
        }
        const d = s.delta;
        if (!s.t || stale || d == null) add(row,"old",!s.t?"No data":stale?"Stale":"—");
        else add(row,d>0?"rise":d<0?"fall":"",d===0?"→ Steady":(d>0?"↑ ":"↓ ")+Math.abs(d).toFixed(1)+" cm");
      }
    }
    const foot = add(root,"foot");
    if (!data.warnings) add(foot,"rise","Flood warning feed unavailable");
    else if (!data.warnings.length) add(foot,"rw-clear","No active alerts or warnings · "+c.radius+" km");
    else for (const w of data.warnings) {
      add(foot,w.level===3?"rise":"warning",
        ["","Severe flood warning","Flood warning","Flood alert"][w.level]+" · "+w.area);
    }
    return root;
  }
});
