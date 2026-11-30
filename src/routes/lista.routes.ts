import { Router } from "express";
import { env } from "@/config/env";
import { quizClient } from "@/shared/clients/quiz.client";
import { middlewareAutenticacao } from "@/shared/middlewares/autenticacao.middleware";
import { criarProxyHandler } from "@/shared/middlewares/proxy.middleware";

const router = Router();

// Rotas de listas de questoes: autenticadas e repassadas ao Quiz-Service.
router.use(middlewareAutenticacao);

// Exportar a lista em PDF renderiza com Chrome headless no Quiz-Service e pode
// demorar bem mais que o timeout padrao do proxy; precisa vir antes do catch-all.
router.get("/:id/pdf", criarProxyHandler(quizClient, { timeoutMs: env.PDF_PROXY_TIMEOUT_MS }));

router.all(/.*/, criarProxyHandler(quizClient));

export { router as listasRouter };