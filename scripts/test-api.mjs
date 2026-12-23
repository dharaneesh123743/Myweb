// Smoke-tests every API endpoint against a running server.
// Usage:  npm run test:api            (defaults to http://localhost:3000)
//         BASE_URL=https://your.site npm run test:api
const BASE = process.env.BASE_URL || "http://localhost:3000";
let failures = 0;

async function check(name, fn) {
  try {
    await fn();
    console.log(`  ✓ ${name}`);
  } catch (e) {
    failures++;
    console.log(`  ✗ ${name}\n      ${e.message}`);
  }
}
function expect(cond, msg) {
  if (!cond) throw new Error(msg);
}
async function call(path, init) {
  const res = await fetch(BASE + path, init);
  const body = await res.json().catch(() => null);
  return { status: res.status, body };
}
const post = (body, headers = { "Content-Type": "application/json" }) =>
  call("/api/contact", { method: "POST", headers, body: typeof body === "string" ? body : JSON.stringify(body) });

console.log(`Testing ${BASE}\n`);

await check("GET /api/health → 200, db up", async () => {
  const r = await call("/api/health");
  expect(r.status === 200, `status ${r.status}`);
  expect(r.body.db === "up" && r.body.seeded === true, JSON.stringify(r.body));
});

await check("GET /api/portfolio → profile, stack, services, projects", async () => {
  const r = await call("/api/portfolio");
  expect(r.status === 200, `status ${r.status}`);
  const { profile, skillCategories, services, projects } = r.body;
  expect(profile?.name, "missing profile");
  expect(skillCategories.length > 0 && services.length > 0 && projects.length > 0, "empty collections");
});

let firstSlug;
await check("GET /api/projects → list without descriptions", async () => {
  const r = await call("/api/projects");
  expect(r.status === 200 && r.body.count > 0, `status ${r.status}`);
  expect(!("description" in r.body.projects[0]), "list should omit description");
  firstSlug = r.body.projects[0].slug;
});

await check("GET /api/projects?tag=… filters", async () => {
  const all = await call("/api/projects");
  const tag = all.body.projects[0].tags[0];
  const r = await call(`/api/projects?tag=${encodeURIComponent(tag)}`);
  expect(r.status === 200 && r.body.projects.every((p) => p.tags.includes(tag)), "filter mismatch");
});

await check("GET /api/projects/:slug → 200 with description", async () => {
  const r = await call(`/api/projects/${firstSlug}`);
  expect(r.status === 200 && r.body.project.description, `status ${r.status}`);
});

await check("GET /api/projects/unknown → 404", async () => {
  const r = await call("/api/projects/does-not-exist");
  expect(r.status === 404, `status ${r.status}`);
});

await check("POST /api/contact invalid JSON → 400", async () => {
  const r = await post("{not json");
  expect(r.status === 400, `status ${r.status}`);
});

await check("POST /api/contact wrong content-type → 415", async () => {
  const r = await post("name=x", { "Content-Type": "text/plain" });
  expect(r.status === 415, `status ${r.status}`);
});

await check("POST /api/contact invalid fields → 422 with field errors", async () => {
  const r = await post({ name: "A", email: "nope", message: "hi" });
  expect(r.status === 422, `status ${r.status}`);
  const f = r.body.error.fields;
  expect(f.name && f.email && f.message, JSON.stringify(f));
});

await check("POST /api/contact valid → 201 stored", async () => {
  const r = await post({
    name: "Test Runner",
    email: "test@example.com",
    company: "ACME",
    budget: "Not sure yet",
    message: "Hello from scripts/test-api.mjs — please ignore.",
  });
  expect(r.status === 201 && r.body.id, `status ${r.status} ${JSON.stringify(r.body)}`);
});

console.log(failures ? `\n${failures} check(s) failed.` : "\nAll checks passed.");
process.exit(failures ? 1 : 0);
