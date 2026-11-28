// Load test for the public API. Run it against a copy of Offlineflag, never a shared production one:
//
//   k6 run -e BASE_URL=https://flags.example.com -e KEY=ofk_... -e FLAG=new-checkout \
//          -e ENVIRONMENT=production scripts/load-test/api-v1.js
//
// It ramps to 5000 simultaneous callers (virtual users), each repeatedly reading the flag list
// (with ETag revalidation, like a well-behaved client) and evaluating one flag. It fails when the
// 95th percentile is slower than 100 ms or more than 0.1% of calls fail.
import http from "k6/http";
import { check } from "k6";

const base = __ENV.BASE_URL || "http://localhost:3000";
const key = __ENV.KEY;
const flag = __ENV.FLAG || "new-checkout";
const environment = __ENV.ENVIRONMENT || "production";

export const options = {
  stages: [
    { duration: "30s", target: 1000 },
    { duration: "30s", target: 5000 },
    { duration: "2m", target: 5000 },
    { duration: "30s", target: 0 },
  ],
  thresholds: {
    http_req_failed: ["rate<0.001"],
    http_req_duration: ["p(95)<100"],
  },
};

const headers = { Authorization: `Bearer ${key}` };
let etag = "";

export default function () {
  const list = http.get(`${base}/api/v1/flags`, { headers: etag ? { ...headers, "If-None-Match": etag } : headers });
  check(list, { "list is 200 or 304": (r) => r.status === 200 || r.status === 304 });
  if (list.status === 200) etag = list.headers["Etag"] || "";

  const decision = http.get(`${base}/api/v1/flags/${flag}/evaluate?environment=${environment}&user_id=u_${__VU}`, { headers });
  check(decision, { "evaluate is 200": (r) => r.status === 200 });
}
