export type Pass = "ikon" | "epic";
export type Destination = { slug: string; name: string; pass: Pass; lat: number; lon: number; road: string; reportUrl: string; note?: string };

export const destinations: Destination[] = [
  {slug:"arapahoe-basin",name:"Arapahoe Basin",pass:"ikon",lat:39.6425,lon:-105.8719,road:"I-70 / US-6",reportUrl:"https://www.arapahoebasin.com/snow-report/"},
  {slug:"aspen-snowmass",name:"Aspen Snowmass",pass:"ikon",lat:39.2084,lon:-106.9490,road:"I-70 / CO-82",reportUrl:"https://www.aspensnowmass.com/visit/mountain-conditions/snow-and-weather",note:"Four mountains, one pass destination"},
  {slug:"copper",name:"Copper Mountain",pass:"ikon",lat:39.5022,lon:-106.1497,road:"I-70 / CO-91",reportUrl:"https://www.coppercolorado.com/the-mountain/conditions-weather/snow-report"},
  {slug:"eldora",name:"Eldora",pass:"ikon",lat:39.9372,lon:-105.5827,road:"CO-119",reportUrl:"https://www.eldora.com/mountain/conditions"},
  {slug:"steamboat",name:"Steamboat",pass:"ikon",lat:40.4572,lon:-106.8045,road:"I-70 / US-40",reportUrl:"https://www.steamboat.com/the-mountain/mountain-report"},
  {slug:"winter-park",name:"Winter Park",pass:"ikon",lat:39.8868,lon:-105.7625,road:"US-40",reportUrl:"https://www.winterparkresort.com/the-mountain/mountain-report"},
  {slug:"vail",name:"Vail",pass:"epic",lat:39.6403,lon:-106.3742,road:"I-70",reportUrl:"https://www.vail.com/the-mountain/mountain-conditions/snow-and-weather-report.aspx"},
  {slug:"beaver-creek",name:"Beaver Creek",pass:"epic",lat:39.6042,lon:-106.5165,road:"I-70 / US-6",reportUrl:"https://www.beavercreek.com/the-mountain/mountain-conditions/snow-and-weather-report.aspx"},
  {slug:"breckenridge",name:"Breckenridge",pass:"epic",lat:39.4817,lon:-106.0384,road:"I-70 / CO-9",reportUrl:"https://www.breckenridge.com/the-mountain/mountain-conditions/snow-and-weather-report.aspx"},
  {slug:"keystone",name:"Keystone",pass:"epic",lat:39.6050,lon:-105.9542,road:"I-70 / US-6",reportUrl:"https://www.keystoneresort.com/the-mountain/mountain-conditions/snow-and-weather-report.aspx"},
  {slug:"crested-butte",name:"Crested Butte",pass:"epic",lat:38.8993,lon:-106.9652,road:"US-285 / CO-135",reportUrl:"https://www.skicb.com/the-mountain/mountain-conditions/snow-and-weather-report.aspx"},
  {slug:"telluride",name:"Telluride",pass:"epic",lat:37.9375,lon:-107.8123,road:"US-285 / US-50 / CO-145",reportUrl:"https://www.tellurideskiresort.com/mountain-report/",note:"Epic access varies by pass product"}
];
export function getDestination(slug:string){return destinations.find(d=>d.slug===slug)}
