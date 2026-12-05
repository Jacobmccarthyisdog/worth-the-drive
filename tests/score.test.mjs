import {test} from "node:test";
import {strict as assert} from "node:assert";
import {scoreConditions} from "../lib/score.mjs";
test("full powder day ranks and caps snow",()=>{const s=scoreConditions({recentSnowIn:30,forecastSnowIn:30,windMph:10,terrainOpenPct:100,snotelDeltaIn:8,routeMinutes:180,isOpen:true});assert.equal(s.score,100);assert.equal(s.eligible,true)});
test("missing official report does not rank",()=>{const s=scoreConditions({forecastSnowIn:8,windMph:10,terrainOpenPct:90,snotelDeltaIn:3,routeMinutes:120,isOpen:true});assert.equal(s.eligible,false);assert.match(s.reasons.join(),/Official/)});
test("four hour cutoff is a hard gate",()=>{const s=scoreConditions({recentSnowIn:12,forecastSnowIn:12,windMph:10,terrainOpenPct:100,snotelDeltaIn:6,routeMinutes:241,isOpen:true});assert.equal(s.eligible,false)});
test("unknown operating status does not rank",()=>{const s=scoreConditions({recentSnowIn:12,forecastSnowIn:12,windMph:10,terrainOpenPct:100,snotelDeltaIn:6,routeMinutes:120});assert.equal(s.eligible,false);assert.match(s.reasons.join(),/unverified/)});
