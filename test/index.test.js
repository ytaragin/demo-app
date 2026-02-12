const http = require("http");
const app = require("../src/index");

let server;
let passed = 0;
let failed = 0;
const PORT = 0; // random port

function request(method, path, body) {
  return new Promise((resolve, reject) => {
    const data = body ? JSON.stringify(body) : undefined;
    const options = {
      hostname: "localhost",
      port: server.address().port,
      path,
      method,
      headers: { "Content-Type": "application/json" },
    };
    const req = http.request(options, (res) => {
      let responseBody = "";
      res.on("data", (chunk) => (responseBody += chunk));
      res.on("end", () => {
        try {
          resolve({ status: res.statusCode, body: JSON.parse(responseBody) });
        } catch {
          resolve({ status: res.statusCode, body: responseBody });
        }
      });
    });
    req.on("error", reject);
    if (data) req.write(data);
    req.end();
  });
}

function assert(condition, message) {
  if (condition) {
    passed++;
    console.log(`  ✓ ${message}`);
  } else {
    failed++;
    console.log(`  ✗ ${message}`);
  }
}

async function runTests() {
  console.log("POST /register:");

  // Valid registration
  const r1 = await request("POST", "/register", {
    email: "alice@example.com",
    age: 30,
  });
  assert(r1.status === 201, "returns 201 for valid registration");

  // Invalid email
  const r2 = await request("POST", "/register", {
    email: "bad",
    age: 25,
  });
  assert(r2.status === 400, "returns 400 for invalid email");

  // Missing age
  const r3 = await request("POST", "/register", {
    email: "bob@example.com",
  });
  assert(r3.status === 400, "returns 400 for missing age");

  console.log("\nGET /health:");
  const r4 = await request("GET", "/health");
  assert(r4.status === 200, "returns 200 for health check");
  assert(r4.body.status === "ok", "health check says ok");

  console.log(`\n${passed} passed, ${failed} failed`);
  server.close();
  process.exit(failed > 0 ? 1 : 0);
}

server = app.listen(PORT, () => {
  runTests().catch((err) => {
    console.error("Test error:", err);
    server.close();
    process.exit(1);
  });
});
