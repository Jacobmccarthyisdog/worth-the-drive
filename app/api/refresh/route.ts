import { createHash } from "node:crypto";
import { destinations } from "@/lib/destinations";
import { getConditions } from "@/lib/conditions";
import { database } from "@/lib/db";

export async function GET(request:Request){
  if(!process.env.CRON_SECRET) return Response.json({status:"disabled",reason:"CRON_SECRET is not configured"});
  if(request.headers.get("authorization")!==`Bearer ${process.env.CRON_SECRET}`) return new Response("Unauthorized",{status:401});
  const sql=database();
  if(!sql) return Response.json({status:"disabled",reason:"DATABASE_URL is not configured"});
  const lock=await sql`insert into job_leases (name,expires_at) values ('refresh',now()+interval '10 minutes') on conflict (name) do update set expires_at=excluded.expires_at where job_leases.expires_at<now() returning name`;
  if(!lock.length) return Response.json({status:"already running"});
  let runId:number|undefined;
  try{
    const runs=await sql`insert into ingestion_runs (status) values ('running') returning id`;
    runId=Number(runs[0].id);
    const results=await Promise.allSettled(destinations.map(getConditions));
    let stored=0;
    for(const result of results){
      if(result.status!=="fulfilled") continue;
      const item=result.value;
      const normalized={forecastSnowIn:item.forecastSnowIn,windMph:item.windMph,forecast:item.forecast};
      const hash=createHash("sha256").update(JSON.stringify(normalized)).digest("hex");
      await sql`insert into source_snapshots (destination_slug,source_kind,source_url,observed_at,payload_hash,normalized) values (${item.destination.slug},'nws',${item.sourceUrl},${item.forecastIssuedAt},${hash},${JSON.stringify(normalized)}::jsonb) on conflict do nothing`;
      stored++;
    }
    await sql`update ingestion_runs set status='complete',completed_at=now() where id=${runId}`;
    return Response.json({status:"complete",stored});
  }catch(error){
    console.error("Refresh failed",error);
    if(runId) await sql`update ingestion_runs set status='failed',error=${String(error)},completed_at=now() where id=${runId}`;
    return Response.json({error:"Refresh failed"},{status:500});
  }finally{await sql`delete from job_leases where name='refresh'`}
}
