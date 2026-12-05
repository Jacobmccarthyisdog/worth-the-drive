# Worth the Drive?

A Colorado mountain briefing for tomorrow's ride from central Denver. Compare the current Ikon and Epic destinations, inspect NWS forecasts and source links, and see why the app can or cannot make a recommendation.

## Run locally

Use Node 22 or later. Run `npm ci` and `npm run dev`. The app displays live NWS forecasts without credentials. Add `GOOGLE_MAPS_API_KEY` to `.env.local` for future-departure route estimates. The score needs verified official resort data before it can rank a destination; those adapters are still under source review.

## Data and method

Forecasts come from the [National Weather Service API](https://www.weather.gov/documentation/services-web-api). Resort report links point to each official source. Google Routes is queried server-side for a 6 AM Denver departure when configured; route results are never persisted. The score uses official 24-hour snow (40%), next-day forecast snow (25%), weather (15%), open terrain (10%), and SNOTEL snow depth change (10%). At least 75% coverage, a verified resort report, a forecast, and a route under four hours are required for ranking.

Run `db/schema.sql` against a Neon Postgres database, then configure `DATABASE_URL` and `CRON_SECRET` in Vercel to enable the daily refresh job at 12:10 UTC. `/api/refresh` accepts only `Authorization: Bearer <CRON_SECRET>`.

## Status

The live forecast experience is implemented. Resort report ingestion, SNOTEL matching, CDOT corridor closures, and AI explanation generation require further source validation and integration. Until those inputs exist, the app shows limited data and makes no ranked recommendation. This avoids presenting a partial score as a confident trip decision.
