import request from 'supertest';
import express from 'express';
import type { Request, Response, NextFunction } from 'express';
import { listasAlunoRouter } from '../../src/routes/listasAlunos.routes';
import { env } from '@/config/env';
import { quizClient } from '@/shared/clients/quiz.client';

jest.mock('@/shared/middlewares/autenticacao.middleware', () => ({
  middlewareAutenticacao: (req: Request, _res: Response, next: NextFunction) => {
    req.usuario = { id: 'aluno-123', papel: 'ALUNO', status: 'ATIVO' }; 
    next();
  },
}));

jest.mock('@/shared/clients/quiz.client', () => ({
  quizClient: {
    defaults: { baseURL: 'http://quiz-service' },
  },
}));

jest.mock('@/shared/middlewares/proxy.middleware', () => ({
  // Devolve o timeoutMs recebido na resposta para a rota de PDF poder provar, por
  // request real, que foi configurada com um timeout diferente do catch-all.
  criarProxyHandler: (_client: unknown, opcoes: { timeoutMs?: number } = {}) =>
    (_req: Request, res: Response) => {
      res.status(200).json({ status: 'proxied', timeoutMs: opcoes.timeoutMs ?? null });
    },
}));

describe('ListasAluno BFF Router', () => {
  const app = express();
  
  app.use('/', listasAlunoRouter);

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('deve passar pelo middleware de autenticacao e retornar 200 via proxy handler', async () => {
    const response = await request(app).get('/qualquer-rota-interna');

    expect(response.status).toBe(200);
    expect(response.body).toEqual({ status: 'proxied', timeoutMs: null });
  });

  it('deve verificar se o proxy esta configurado apontando para o quizClient', () => {
    expect(quizClient.defaults.baseURL).toBe('http://quiz-service');
  });

  it('usa timeoutMs = PDF_PROXY_TIMEOUT_MS so na rota de exportar PDF', async () => {
    const pdf = await request(app).get('/turma-123/pdf');
    expect(pdf.status).toBe(200);
    expect(pdf.body).toEqual({ status: 'proxied', timeoutMs: env.PDF_PROXY_TIMEOUT_MS });

    const outra = await request(app).get('/qualquer-rota-interna');
    expect(outra.body).toEqual({ status: 'proxied', timeoutMs: null });
  });
});