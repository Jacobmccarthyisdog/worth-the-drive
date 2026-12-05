import { destinations, type Destination } from "./destinations";
import { scoreConditions } from "./score";

export type MountainConditions = {
  destination: Destination;
  forecastSnowIn: number | null;
  windMph: number | null;
  forecast: string;
  forecastIssuedAt: string | null;
  routeMinutes: number | null;
  routeError: string | null;
  score: ReturnType<typeof scoreConditions>;
  sourceUrl: string;
};

const userAgent = "WorthTheDrive/0.1 (https://github.com/Jacobmccarthyisdog/worth-the-drive)";
async function nwsJson(url:string):Promise<any>{
  const response=await fetch(url,{headers:{"User-Agent":userAgent,"Accept":"application/geo+json"},next:{revalidate:3600},signal:AbortSignal.timeout(9000)});
  if(!response.ok) throw new Error(`NWS ${response.status}`);
  return response.json();
}
function nextMountainDay(){
  const today=new Intl.DateTimeFormat("en-CA",{timeZone:"America/Denver",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date());
  const [y,m,d]=today.split("-").map(Number);
  const midday=new Date(Date.UTC(y,m-1,d+1,12));
  const zone=new Intl.DateTimeFormat("en-US",{timeZone:"America/Denver",timeZoneName:"shortOffset"}).formatToParts(midday).find(part=>part.type==="timeZoneName")?.value??"GMT-7";
  const offset=Number(zone.match(/GMT([+-]\d+)/)?.[1]??-7);
  return new Date(Date.UTC(y,m-1,d+1,6-offset)).toISOString();
}
function targetDay(){return nextMountainDay().slice(0,10)}
function inDenverDay(iso:string){return new Intl.DateTimeFormat("en-CA",{timeZone:"America/Denver",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date(iso))===targetDay()}
async function getForecast(destination:Destination){
  const point=await nwsJson(`https://api.weather.gov/points/${destination.lat},${destination.lon}`);
  const grid=await nwsJson(point.properties.forecastGridData);
  const hourly=await nwsJson(point.properties.forecastHourly);
  const snowfall=grid.properties.snowfallAmount?.values as {validTime:string;value:number|null}[]|undefined;
  let mm=0, found=false;
  for(const entry of snowfall??[]){
    const [start,duration]=entry.validTime.split("/");
    const hours=Number(duration?.match(/PT(\d+)H/)?.[1]??1);
    const dayHours=Array.from({length:Math.min(hours,24)},(_,i)=>new Date(new Date(start).getTime()+i*3600000).toISOString()).filter(inDenverDay).length;
    if(dayHours&&entry.value!=null){mm+=entry.value*dayHours/hours;found=true}
  }
  const periods=(hourly.properties.periods as {startTime:string;windSpeed:string;shortForecast:string}[]).filter(p=>inDenverDay(p.startTime));
  const wind=periods.map(p=>Number(p.windSpeed.match(/\d+/)?.[0])).filter(Number.isFinite);
  return {forecastSnowIn:found?Math.round(mm/25.4*10)/10:null,windMph:wind.length?Math.max(...wind):null,forecast:periods.slice(0,3).map(p=>p.shortForecast).filter(Boolean).join(" · ")||"Forecast pending",forecastIssuedAt:hourly.properties.updateTime??null,sourceUrl:point.properties.forecastHourly as string};
}
async function routeMinutes(destination:Destination):Promise<{minutes:number|null;error:string|null}>{
  const key=process.env.GOOGLE_MAPS_API_KEY;
  if(!key) return {minutes:null,error:"Routing has not been configured"};
  try{
    const response=await fetch("https://routes.googleapis.com/directions/v2:computeRoutes",{method:"POST",headers:{"Content-Type":"application/json","X-Goog-Api-Key":key,"X-Goog-FieldMask":"routes.duration"},body:JSON.stringify({origin:{location:{latLng:{latitude:39.7392,longitude:-104.9903}}},destination:{location:{latLng:{latitude:destination.lat,longitude:destination.lon}}},travelMode:"DRIVE",routingPreference:"TRAFFIC_AWARE",departureTime:nextMountainDay()}),cache:"no-store",signal:AbortSignal.timeout(8000)});
    if(!response.ok) throw new Error(`Routes ${response.status}`);
    const payload=await response.json();
    const seconds=Number(String(payload.routes?.[0]?.duration??"").replace("s",""));
    return {minutes:Number.isFinite(seconds)&&seconds>0?Math.round(seconds/60):null,error:null};
  }catch(error){console.error("Route lookup failed",destination.slug,error);return {minutes:null,error:"Route estimate temporarily unavailable"}}
}
export async function getConditions(destination:Destination):Promise<MountainConditions>{
  const [forecast,route]=await Promise.allSettled([getForecast(destination),routeMinutes(destination)]);
  const weather=forecast.status==="fulfilled"?forecast.value:{forecastSnowIn:null,windMph:null,forecast:"Forecast temporarily unavailable",forecastIssuedAt:null,sourceUrl:"https://www.weather.gov/"};
  if(forecast.status==="rejected") console.error("Forecast lookup failed",destination.slug,forecast.reason);
  const travel=route.status==="fulfilled"?route.value:{minutes:null,error:"Route estimate temporarily unavailable"};
  return {destination,...weather,routeMinutes:travel.minutes,routeError:travel.error,score:scoreConditions({recentSnowIn:null,forecastSnowIn:weather.forecastSnowIn,windMph:weather.windMph,terrainOpenPct:null,snotelDeltaIn:null,routeMinutes:travel.minutes,isOpen:null}),sourceUrl:weather.sourceUrl};
}
export async function getPassConditions(pass:"ikon"|"epic"){return Promise.all(destinations.filter(d=>d.pass===pass).map(getConditions))}
