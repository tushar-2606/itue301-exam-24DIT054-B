# SwiftParcel

SwiftParcel is a courier booking and tracking practical project using a React
frontend and an Express/Mongoose backend.

## Run the backend

1. Copy `backend/.env.example` to `backend/.env` and set your local MongoDB URI
   and a private JWT secret.
2. From `backend`, run `npm install`.
3. Run `npm run seed` to create the three sample hubs.
4. Run `npm start` to start the API after it connects to MongoDB.

The API is served under `/api/v1`.

## Task 5: Hub cache

`GET /api/v1/hubs` caches only operational hubs in an in-process `node-cache`
instance for 60 seconds. The first request after a cache miss reads MongoDB,
stores the hub list, and returns `X-Cache: MISS`. Requests served from that
entry return the same response structure with `X-Cache: HIT`. The cache entry
expires after its standard TTL. A successful agent update to any hub deletes
the cached hub list, so the next list request reads MongoDB and returns `MISS`.

### Cache performance measurement

Run `npm run measure:cache` from `backend`. The script clears the same in-process
cache before each of three MISS requests, then makes three HIT requests. Times
are measured around each local HTTP request and the averages are calculated
from those six responses.

| Request | Cache Status | Response Time |
|---:|:---:|---:|
| 1 | MISS | 58.26 ms |
| 2 | MISS | 8.28 ms |
| 3 | MISS | 6.12 ms |
| 4 | HIT | 2.21 ms |
| 5 | HIT | 4.18 ms |
| 6 | HIT | 2.37 ms |

Average MISS: 24.22 ms  
Average HIT: 2.92 ms

For this local run, cache hits averaged 21.30 ms faster than cache misses;
these measurements include local HTTP and process overhead and are not a
production benchmark.

## Task 5: Parcel notification flow

After a parcel is saved, the API emits `parcel-booked` with the tracking ID,
destination city, and the authenticated customer's email. The shared
`ParcelEvents` instance delivers the event to the notification listener. The
listener logs a notification start, waits asynchronously for two seconds to
simulate an SMS, then logs completion and elapsed time. Listener errors are
caught and logged.

The route does not await the notification. It emits the event and immediately
sends the HTTP 201 booking response; the simulated SMS continues in the
background.

In the verification run, an invalid booking returned HTTP 400 without a
notification. A valid booking returned HTTP 201 in 11 ms; the server logged
`[NOTIFY] START`, the completed POST request, then `[NOTIFY] DONE` 2,012 ms
after START.

## Scaling analysis

- Each backend instance has a separate in-memory cache, so cache values and invalidations are not shared and instances can serve inconsistent hub data.
- Redis can provide a shared cache and common TTL/invalidation behavior for all instances.
- An in-process EventEmitter is volatile; its events can be lost if its process crashes and other instances cannot consume them.
- A durable queue such as BullMQ with Redis, RabbitMQ, or Kafka can persist notification jobs, support retries, and let independent workers process them.
