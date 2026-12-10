import { Router } from "express";
import { env } from "@/config/env";
import { quizClient } from "@/shared/clients/quiz.client";
import { middlewareAutenticacao } from "@/shared/middlewares/autenticacao.middleware";
import { criarProxyHandler } from "@/shared/middlewares/proxy.middleware";

const router = Router();

// Rotas das listas sob a otica do aluno (resolucao/entrega): proxy ao Quiz-Service.
router.use(middlewareAutenticacao);

// Exportar a lista resolvida em PDF renderiza com Chrome headless no Quiz-Service
// e pode demorar bem mais que o timeout padrao do proxy; vem antes do catch-all.
router.get(
  "/:listaTurmaId/pdf",
  criarProxyHandler(quizClient, { timeoutMs: env.PDF_PROXY_TIMEOUT_MS }),
);

router.all(/.*/, criarProxyHandler(quizClient));

export { router as listasAlunoRouter };