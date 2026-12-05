import { scoreConditions as rawScore, weights } from "./score.mjs";
export {weights};
export type ScoreInput = {recentSnowIn?:number|null;forecastSnowIn?:number|null;windMph?:number|null;terrainOpenPct?:number|null;snotelDeltaIn?:number|null;routeMinutes?:number|null;isOpen?:boolean|null;roadClosed?:boolean;blizzardWarning?:boolean};
export type ScoreResult = {score:number|null;coverage:number;components:Record<string,number|null>;eligible:boolean;reasons:string[];label:string};
export const scoreConditions = rawScore as (input:ScoreInput)=>ScoreResult;
