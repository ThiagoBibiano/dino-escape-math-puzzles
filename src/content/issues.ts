/** Problemas encontrados no conteúdo, sempre com arquivo + caminho no JSON + mensagem. */
import { z } from 'zod';

/** Mensagens do Zod em português (configuração global); campo que falta ganha uma mensagem direta. */
export function setPortugueseMessages(): void {
  z.config(z.locales.pt());
  z.config({
    customError: (issue) =>
      issue.code === 'invalid_type' && issue.input === undefined
        ? 'campo obrigatório ausente'
        : undefined,
  });
}

export interface ContentIssue {
  /** Caminho do arquivo a partir da raiz do projeto, como "content/skills.json". */
  readonly file: string;
  /** Caminho dentro do JSON, como "puzzles[1].hotspot.x". Vazio quando vale para o arquivo todo. */
  readonly path: string;
  readonly message: string;
}

/** Registra um problema. */
export type Report = (file: string, path: string, message: string) => void;

const IDENTIFIER = /^[A-Za-z_$][\w$]*$/;

/** ["puzzles", 1, "hotspot", "x"] → "puzzles[1].hotspot.x"; chaves com ponto viram ["a.b"]. */
export function formatPath(path: readonly PropertyKey[]): string {
  return path
    .map((key, index) => {
      if (typeof key === 'number') return `[${key}]`;
      const name = String(key);
      if (!IDENTIFIER.test(name)) return `[${JSON.stringify(name)}]`;
      return index === 0 ? name : `.${name}`;
    })
    .join('');
}

/** Converte um erro do Zod em problemas. Erros de chave de registro mostram o motivo real. */
export function issuesFromZod(file: string, error: z.ZodError): ContentIssue[] {
  return error.issues.map((issue) => {
    const message =
      issue.code === 'invalid_key'
        ? `chave inválida: ${issue.issues.map((inner) => inner.message).join('; ')}`
        : issue.message;
    return { file, path: formatPath(issue.path), message };
  });
}

/** Uma linha por problema: "arquivo › caminho: mensagem". */
export function formatIssue({ file, path, message }: ContentIssue): string {
  return path === '' ? `${file}: ${message}` : `${file} › ${path}: ${message}`;
}
