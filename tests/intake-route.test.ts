import assert from "node:assert/strict";
import test from "node:test";

import { POST } from "../app/api/intake/route";

const completeBody = {
  name: "Dana Prospect",
  email: "dana@example.com",
  businessName: "Prospect Co",
  industry: "Commercial contractor",
  primaryPain: "Estimate follow-up sits in one inbox with no owner.",
  currentProcess: "The office checks email and follows up when someone remembers.",
  permissionToFollowUp: true,
  source: "opportunity-estimator",
  growthContext: "Strong starting point (19 of 23). Estimate or proposal follow-up."
};

async function post(body: string, headers?: HeadersInit): Promise<Response> {
  return POST(
    new Request("http://localhost/api/intake", {
      method: "POST",
      headers: { "Content-Type": "application/json", ...headers },
      body
    })
  );
}

test("POST /api/intake returns 400 for an empty body", async () => {
  const response = await post("");
  const payload = await response.json();

  assert.equal(response.status, 400);
  assert.deepEqual(payload.errors, ["Intake must be sent as JSON."]);
  assert.equal("record" in payload, false);
});

test("POST /api/intake returns 400 field errors for an empty object", async () => {
  const response = await post("{}");
  const payload = await response.json();

  assert.equal(response.status, 400);
  assert.ok(payload.errors.includes("Name is required."));
  assert.equal("record" in payload, false);
});

test("POST /api/intake rejects a pasted password without creating a record", async () => {
  const response = await post(
    JSON.stringify({
      ...completeBody,
      currentProcess: "password: hunter2"
    })
  );
  const payload = await response.json();

  assert.equal(response.status, 400);
  assert.ok(payload.errors.some((error: string) => error.includes("passwords")));
  assert.equal("record" in payload, false);
});

test("POST /api/intake accepts operating detail that used to look like a secret", async () => {
  const response = await post(
    JSON.stringify({
      ...completeBody,
      estimatedBusinessImpact: "$4,000 a month in lost jobs",
      currentProcess: "techs login to the dispatch app",
      elapsedMs: 4000
    })
  );
  assert.equal(response.status, 503);
});

test("POST /api/intake returns 503 when storage and email both fail", async () => {
  const response = await post(JSON.stringify({ ...completeBody, elapsedMs: 4000 }));
  const payload = await response.json();

  assert.equal(response.status, 503);
  assert.match(payload.errors[0], /info@parksideag.com/);
  assert.equal("record" in payload, false);
  assert.equal("integrations" in payload, false);
});

test("POST /api/intake success response has no record or integrations", async () => {
  const originalFetch = globalThis.fetch;
  const previous = {
    url: process.env.SUPABASE_URL,
    key: process.env.SUPABASE_SERVICE_ROLE_KEY,
    resend: process.env.RESEND_API_KEY,
    notify: process.env.PARKSIDE_NOTIFY_EMAIL
  };
  process.env.SUPABASE_URL = "https://example.supabase.co";
  process.env.SUPABASE_SERVICE_ROLE_KEY = "service-role";
  process.env.RESEND_API_KEY = "re_test";
  process.env.PARKSIDE_NOTIFY_EMAIL = "notify@example.com";
  globalThis.fetch = async () => new Response("{}", { status: 201 });

  try {
    const response = await post(JSON.stringify({ ...completeBody, elapsedMs: 4000 }));
    const payload = await response.json();
    assert.equal(response.status, 200);
    assert.match(payload.correlationId, /^PS-INTAKE-/);
    assert.equal("record" in payload, false);
    assert.equal("integrations" in payload, false);
  } finally {
    globalThis.fetch = originalFetch;
    restoreEnv(previous);
  }
});

test("POST /api/intake returns 413 for a body over 20000 bytes", async () => {
  const response = await post(JSON.stringify({ ...completeBody, primaryPain: "x".repeat(20_001) }));
  assert.equal(response.status, 413);
});

test("POST /api/intake ignores a filled honeypot without storage or email", async () => {
  const originalFetch = globalThis.fetch;
  const calls: string[] = [];
  const previous = {
    url: process.env.SUPABASE_URL,
    key: process.env.SUPABASE_SERVICE_ROLE_KEY,
    resend: process.env.RESEND_API_KEY,
    notify: process.env.PARKSIDE_NOTIFY_EMAIL
  };
  process.env.SUPABASE_URL = "https://example.supabase.co";
  process.env.SUPABASE_SERVICE_ROLE_KEY = "service-role";
  process.env.RESEND_API_KEY = "re_test";
  process.env.PARKSIDE_NOTIFY_EMAIL = "notify@example.com";
  globalThis.fetch = async (input) => {
    calls.push(String(input));
    return new Response("{}", { status: 201 });
  };

  try {
    const response = await post(
      JSON.stringify({ ...completeBody, company_website: "https://spam.example", elapsedMs: 9000 })
    );
    const payload = await response.json();
    assert.equal(response.status, 200);
    assert.equal("correlationId" in payload, false);
    assert.equal(calls.length, 0);
  } finally {
    globalThis.fetch = originalFetch;
    restoreEnv(previous);
  }
});

test("each interest sets the source, subject, and message", async () => {
  const cases = [
    {
      interest: "snapshot",
      source: "intake:snapshot",
      subject: "[Snapshot] New request: Prospect Co",
      message: "Got it. Anthony will reply by email to set up your free Snapshot.",
      tier: "not-paid"
    },
    {
      interest: "security-check",
      source: "intake:security-check",
      subject: "[Security Check] New request: Prospect Co",
      message: "Got it. Anthony will reply by email about your Security Check.",
      tier: "paid-interest"
    },
    {
      interest: "blueprint",
      source: "intake:blueprint",
      subject: "[Blueprint] New request: Prospect Co",
      message: "Got it. Anthony will reply by email about your Blueprint.",
      tier: "paid-interest"
    }
  ] as const;

  for (const item of cases) {
    const originalFetch = globalThis.fetch;
    const calls: Array<{ url: string; body: string }> = [];
    const previous = {
      url: process.env.SUPABASE_URL,
      key: process.env.SUPABASE_SERVICE_ROLE_KEY,
      resend: process.env.RESEND_API_KEY,
      notify: process.env.PARKSIDE_NOTIFY_EMAIL
    };
    process.env.SUPABASE_URL = "https://example.supabase.co";
    process.env.SUPABASE_SERVICE_ROLE_KEY = "service-role";
    process.env.RESEND_API_KEY = "re_test";
    process.env.PARKSIDE_NOTIFY_EMAIL = "notify@example.com";
    globalThis.fetch = (async (input: string | URL | Request, init?: RequestInit) => {
      calls.push({ url: String(input), body: String(init?.body ?? "") });
      return new Response("{}", { status: 201 });
    }) as typeof fetch;

    try {
      const response = await post(JSON.stringify({ ...completeBody, interest: item.interest, elapsedMs: 4000 }));
      const payload = await response.json();
      assert.equal(response.status, 200);
      assert.equal(payload.message, item.message);
      const stored = calls.find((call) => call.url.includes("supabase"));
      const emailed = calls.find((call) => call.url.includes("resend"));
      assert.ok(stored && emailed);
      const record = JSON.parse(stored.body) as { source: string; lead_tier: string };
      const email = JSON.parse(emailed.body) as { subject: string };
      assert.equal(record.source, item.source);
      assert.equal(email.subject, item.subject);
      if (item.tier === "paid-interest") {
        assert.equal(record.lead_tier, "paid-interest");
        assert.notEqual(record.lead_tier, "not ready");
      } else {
        assert.notEqual(record.lead_tier, "paid-interest");
      }
    } finally {
      globalThis.fetch = originalFetch;
      restoreEnv(previous);
    }
  }
});

test("POST /api/intake stays silent when elapsedMs is missing", async () => {
  const originalFetch = globalThis.fetch;
  const calls: string[] = [];
  const previous = {
    url: process.env.SUPABASE_URL,
    key: process.env.SUPABASE_SERVICE_ROLE_KEY,
    resend: process.env.RESEND_API_KEY,
    notify: process.env.PARKSIDE_NOTIFY_EMAIL
  };
  process.env.SUPABASE_URL = "https://example.supabase.co";
  process.env.SUPABASE_SERVICE_ROLE_KEY = "service-role";
  process.env.RESEND_API_KEY = "re_test";
  process.env.PARKSIDE_NOTIFY_EMAIL = "notify@example.com";
  globalThis.fetch = async (input) => {
    calls.push(String(input));
    return new Response("{}", { status: 201 });
  };

  try {
    const response = await post(JSON.stringify(completeBody));
    const payload = await response.json();
    assert.equal(response.status, 200);
    assert.equal("correlationId" in payload, false);
    assert.equal(calls.length, 0);
  } finally {
    globalThis.fetch = originalFetch;
    restoreEnv(previous);
  }
});

test("POST /api/intake rejects an @ as the email", async () => {
  const response = await post(JSON.stringify({ ...completeBody, email: "@", elapsedMs: 4000 }));
  const payload = await response.json();
  assert.equal(response.status, 400);
  assert.ok(payload.errors.includes("A valid email is required."));
});

test("POST /api/intake replaces CRLF in the business name with a space", async () => {
  const originalFetch = globalThis.fetch;
  const calls: Array<{ url: string; body: string }> = [];
  const previous = {
    url: process.env.SUPABASE_URL,
    key: process.env.SUPABASE_SERVICE_ROLE_KEY,
    resend: process.env.RESEND_API_KEY,
    notify: process.env.PARKSIDE_NOTIFY_EMAIL
  };
  process.env.SUPABASE_URL = "https://example.supabase.co";
  process.env.SUPABASE_SERVICE_ROLE_KEY = "service-role";
  process.env.RESEND_API_KEY = "re_test";
  process.env.PARKSIDE_NOTIFY_EMAIL = "notify@example.com";
  globalThis.fetch = (async (input: string | URL | Request, init?: RequestInit) => {
    calls.push({ url: String(input), body: String(init?.body ?? "") });
    return new Response("{}", { status: 201 });
  }) as typeof fetch;

  try {
    const response = await post(
      JSON.stringify({
        ...completeBody,
        businessName: "Prospect Co\r\nBcc: evil@example.com",
        elapsedMs: 4000
      })
    );
    assert.equal(response.status, 200);
    const emailed = calls.find((call) => call.url.includes("resend"));
    assert.ok(emailed);
    const email = JSON.parse(emailed.body) as { subject: string };
    assert.equal(email.subject.includes("\r") || email.subject.includes("\n"), false);
    assert.equal(email.subject, "[Snapshot] New request: Prospect Co Bcc: evil@example.com");
  } finally {
    globalThis.fetch = originalFetch;
    restoreEnv(previous);
  }
});

function restoreEnv(previous: { url?: string; key?: string; resend?: string; notify?: string }): void {
  if (previous.url === undefined) delete process.env.SUPABASE_URL;
  else process.env.SUPABASE_URL = previous.url;
  if (previous.key === undefined) delete process.env.SUPABASE_SERVICE_ROLE_KEY;
  else process.env.SUPABASE_SERVICE_ROLE_KEY = previous.key;
  if (previous.resend === undefined) delete process.env.RESEND_API_KEY;
  else process.env.RESEND_API_KEY = previous.resend;
  if (previous.notify === undefined) delete process.env.PARKSIDE_NOTIFY_EMAIL;
  else process.env.PARKSIDE_NOTIFY_EMAIL = previous.notify;
}
