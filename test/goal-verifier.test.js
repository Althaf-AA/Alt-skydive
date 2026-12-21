const test = require("node:test");
const assert = require("node:assert/strict");
const { decision, sameProvider, verifyGoal } = require("../app/goal-verifier");
const { OpenAI } = require("../app/openai");

test("provider aliases cannot be used as a separate verifier", () => {
  for (const [first, second] of [
    ["api", "openai"],
    ["chatgpt", "openai"],
    ["gemini", "google"],
    ["routerlive", "openrouter"],
  ])
    assert.equal(sameProvider(first, second), true);
  assert.equal(sameProvider("openai", "google"), false);
});

test("only high-confidence complete verdicts verify the task", () => {
  assert.equal(
    decision(
      '{"status":"complete","confidence":0.95,"evidence":"The requested setting is visible."}',
    ).verified,
    true,
  );
  for (const content of [
    '{"status":"complete","confidence":0.89,"evidence":"unclear"}',
    '{"status":"incomplete","confidence":1,"evidence":"not done"}',
    '{"status":"unknown","confidence":1,"evidence":"unclear"}',
    '{"status":"complete","confidence":1}',
    "not json",
  ])
    assert.notEqual(decision(content).verified, true);
});

test("verifier receives only the goal and fresh screenshot", async () => {
  let request;
  const client = {
    key: "secret",
    endpoint: "https://verifier.example.test/chat",
    constructor: { endpoint: "https://verifier.example.test/chat" },
    request: async (url, options) => {
      request = { url, options };
      return { ok: true, status: 200 };
    },
    payload: (messages, dialogue) => ({ messages, dialogue }),
    read: async () => ({
      content:
        '{"status":"complete","confidence":0.99,"evidence":"The setting is enabled."}',
    }),
    failure: () => "request failed",
  };
  const result = await verifyGoal(client, {
    goal: "Enable the requested setting",
    frame: "data:image/jpeg;base64,abc",
    signal: new AbortController().signal,
  });
  assert.equal(result.verified, true);
  assert.equal(request.url, client.endpoint);
  assert.equal(request.options.redirect, "error");
  assert.equal(request.options.headers.Authorization, "Bearer secret");
  const body = JSON.parse(request.options.body);
  assert.equal(body.dialogue, true);
  assert.deepEqual(body.messages[1].content[0], {
    type: "text",
    text: '{"requested_outcome":"Enable the requested setting"}',
  });
  assert.deepEqual(body.messages[1].content[1], {
    type: "image_url",
    image_url: { url: "data:image/jpeg;base64,abc" },
  });

  const openai = new OpenAI("secret", {
    model: "gpt-6.1-terra",
    language: "en",
  });
  const payload = openai.payload(body.messages, true);
  assert.equal(payload.store, false);
  assert.equal(payload.tools, undefined);
  assert.match(payload.instructions, /read-only verifier/);
  assert.deepEqual(payload.input[0].content[1], {
    type: "input_image",
    image_url: "data:image/jpeg;base64,abc",
  });
  openai.close();
});

test("malformed verdicts and provider errors never verify", async () => {
  const client = {
    endpoint: "https://verifier.example.test/chat",
    constructor: { endpoint: "https://verifier.example.test/chat" },
    request: async () => ({ ok: true, status: 200 }),
    payload: () => ({}),
    read: async () => ({ content: "not json" }),
    failure: () => "request failed",
  };
  assert.equal(
    (
      await verifyGoal(client, {
        goal: "Do the task",
        frame: "data:image/jpeg;base64,abc",
        signal: new AbortController().signal,
      })
    ).verified,
    false,
  );
  client.request = async () => ({ ok: false, status: 429 });
  await assert.rejects(
    verifyGoal(client, {
      goal: "Do the task",
      frame: "data:image/jpeg;base64,abc",
      signal: new AbortController().signal,
    }),
    /rate limit/,
  );
});

test("a cancelled task never sends its screenshot to the verifier", async () => {
  const controller = new AbortController();
  controller.abort();
  let requested = false;
  const client = {
    endpoint: "https://verifier.example.test/chat",
    constructor: { endpoint: "https://verifier.example.test/chat" },
    request: async () => {
      requested = true;
      return { ok: true, status: 200 };
    },
    payload: () => ({}),
    read: async () => ({ content: '{"status":"complete","confidence":1}' }),
    failure: () => "request failed",
  };
  await assert.rejects(
    verifyGoal(client, {
      goal: "Do the task",
      frame: "data:image/jpeg;base64,abc",
      signal: controller.signal,
    }),
    { name: "AbortError" },
  );
  assert.equal(requested, false);
});
