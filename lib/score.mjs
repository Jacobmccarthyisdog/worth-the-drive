export const weights = Object.freeze({recentSnow:40, forecastSnow:25, weather:15, terrain:10, snotel:10});
const capped = (value, limit) => Math.max(0,Math.min(1,value/limit));
export function scoreConditions(input){
  const values = {
    recentSnow: input.recentSnowIn == null ? null : 40*capped(input.recentSnowIn,12),
    forecastSnow: input.forecastSnowIn == null ? null : 25*capped(input.forecastSnowIn,12),
    weather: input.windMph == null ? null : 15*Math.max(0,1-capped(Math.max(0,input.windMph-15),35)),
    terrain: input.terrainOpenPct == null ? null : 10*capped(input.terrainOpenPct,100),
    snotel: input.snotelDeltaIn == null ? null : 10*capped(input.snotelDeltaIn,6)
  };
  const coverage = Object.entries(values).reduce((sum,[key,value])=>sum+(value==null?0:weights[key]),0);
  const reasons=[];
  if(input.recentSnowIn==null) reasons.push("Official 24-hour snow report unavailable");
  if(input.forecastSnowIn==null) reasons.push("NWS snow forecast unavailable");
  if(input.routeMinutes==null) reasons.push("Live drive estimate unavailable");
  if(input.isOpen!==true) reasons.push(input.isOpen===false?"Resort closed":"Resort operating status unverified");
  if(input.roadClosed) reasons.push("Primary road closed");
  if(input.blizzardWarning) reasons.push("Blizzard warning");
  if(input.routeMinutes>240) reasons.push("More than four hours from Denver");
  const eligible = reasons.length===0 && coverage>=75;
  if(coverage<75) reasons.push("Less than 75% score coverage");
  const score = coverage ? Math.round(Object.values(values).reduce((sum,value)=>sum+(value??0),0)*100/coverage) : null;
  return {score,coverage,components:values,eligible,reasons,label:score==null?"No score":score>=70?"Chase it":score>=50?"Worth considering":"Save the gas"};
}
