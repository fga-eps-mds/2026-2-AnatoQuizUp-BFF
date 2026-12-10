import request from "supertest";

jest.mock("@/config/env", () => {
  const actual = jest.requireActual("@/config/env");
  return {
    env: {
      ...actual.env,
      RATE_LIMIT_MAX: 1,
      RATE_LIMIT_WINDOW_MS: 60000,
      TRUST_PROXY_HOPS: 1,
    },
  };
});

import { aplicacao } from "@/config/app";

describe("TRUST_PROXY_HOPS", () => {
  it("configura app.set('trust proxy', n) com o valor do env", () => {
    expect(aplicacao.get("trust proxy")).toBe(1);
  });

  it("com TRUST_PROXY_HOPS=1, X-Forwarded-For passa a definir o IP do cliente", async () => {
    const path = "/api/v1/autenticacao/usuario-atual";

    await request(aplicacao).get(path).set("X-Forwarded-For", "203.0.113.10").expect(401);
    // Mesmo IP forwarded esgotou a cota (RATE_LIMIT_MAX=1): a proxima request dele e 429.
    await request(aplicacao).get(path).set("X-Forwarded-For", "203.0.113.10").expect(429);

    // Um IP forwarded diferente tem cota propria: confirma que o header passou a ser
    // confiavel (ao contrario do TRUST_PROXY_HOPS=0 coberto em rate-limit.spec.ts, onde
    // o IP forjado nao muda o bucket).
    await request(aplicacao).get(path).set("X-Forwarded-For", "203.0.113.20").expect(401);
  });
});
