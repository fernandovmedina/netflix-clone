# Architecture

Only the frontend exists today. The first backend was removed to be rewritten,
so this file shows both: what runs now and how the first version worked.

## Today

```mermaid
flowchart LR
  browser["Browser"]

  subgraph next["Next.js 16 frontend"]
    pages["Pages<br/>home, watch, sign-up, admin"]
    player["Video player<br/>hls.js"]
    client["API client<br/>utils/api/client.ts"]
    data[("Placeholder data")]
  end

  backend["New backend<br/>in progress"]

  browser --> pages
  pages --> player
  pages --> client
  client --> data
  client -.->|not connected yet| backend
```

Every screen gets its data from `frontend/utils/api/client.ts`. A new backend
only has to replace that file.

## First version (up to commit `4716563`)

```mermaid
flowchart TB
  browser["Browser"] --> frontend["Next.js"]
  browser --> nginx["NGINX<br/>load balancer and rate limits"]
  nginx --> auth["Auth gateway x3<br/>Go, checks the JWT"]

  auth -->|through NGINX| catalog["Catalog x2<br/>Go"]
  auth -->|through NGINX| streaming["Streaming x2<br/>Go"]
  auth -->|through NGINX| user["User x2<br/>Go"]

  worker["Video worker x2<br/>Go"]
  db[("PostgreSQL 17<br/>data and job queue")]
  media[("Media volume<br/>HLS files")]

  auth --> db
  catalog --> db
  streaming --> db
  user --> db
  catalog -->|uploads| media
  worker -->|takes video jobs| db
  worker -->|writes HLS| media
  streaming -->|reads HLS| media
```

- One entry point. The gateway checked the token and passed the user to the
  other services.
- PostgreSQL as the queue. Workers took jobs with
  `FOR UPDATE SKIP LOCKED` and a lease, so a crashed worker did not lose a video.
- Stateless services. Any copy could answer any request.
