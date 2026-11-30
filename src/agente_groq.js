import fs from "fs";
import path from "path";
import "dotenv/config";

const historiaUsuario = `
Como um cliente cadastrado na loja virtual,
Quero fazer login usando meu e-mail e senha,
Para acessar minha área de pedidos e acompanhar minhas compras.

Critérios de aceite:
- O e-mail deve ter formato válido.
- A senha deve ter no mínimo 8 caracteres.
- Se as credenciais estiverem incorretas, exibir a mensagem "E-mail ou senha inválidos".
- Após 3 tentativas inválidas seguidas, bloquear temporariamente o botão de entrar por 30 segundos.
`;

function salvarArquivo(pasta, nomeArquivo, conteudo) {
  const caminhoPasta = path.join(process.cwd(), pasta);
  if (!fs.existsSync(caminhoPasta)) {
    fs.mkdirSync(caminhoPasta, { recursive: true });
  }
  const caminhoCompleto = path.join(caminhoPasta, nomeArquivo);
  fs.writeFileSync(caminhoCompleto, conteudo, "utf-8");
  console.log(`Criado: ${path.join(pasta, nomeArquivo)}`);
}

function extrairJson(texto) {
  const limpo = texto
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();

  try {
    return JSON.parse(limpo);
  } catch {
    const inicio = limpo.indexOf("{");
    const fim = limpo.lastIndexOf("}");
    if (inicio !== -1 && fim !== -1 && fim > inicio) {
      return JSON.parse(limpo.slice(inicio, fim + 1));
    }
    throw new Error("Não foi possível interpretar o JSON retornado pelo modelo.");
  }
}

async function gerarProjetoGroq(historia) {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) {
    throw new Error("GROQ_API_KEY não encontrada no arquivo .env");
  }

  const prompt = `
Você é um QA Engineer Sênior e Arquiteto de Automação de Testes especialista em BDD (Gherkin em português), Page Objects e Playwright com JavaScript (ES Modules).

Analise a História de Usuário abaixo e responda EXCLUSIVAMENTE com um objeto JSON válido contendo exatamente estas chaves:
- "nomeBase": string curta em kebab-case (ex: "login")
- "nomeClassePage": string em PascalCase da classe Page Object (ex: "LoginPage")
- "cenariosResumo": string em Markdown listando cenários positivos, negativos e casos de borda
- "conteudoFeature": string com o arquivo .feature completo começando com "# language: pt", usando Funcionalidade, Cenário ou Esquema do Cenário, Dado, Quando, Então e E
- "conteudoPageObject": string com código JavaScript ES Module da classe Page Object (export class <NomeClassePage>) recebendo page no construtor, encapsulando locators semânticos do Playwright (getByLabel, getByRole, getByText) e métodos de ação (sem expect dentro da Page Object)
- "conteudoSteps": string com código JavaScript ES Module contendo os steps completos usando @playwright/test e playwright-bdd, importando a Page Object de ../pages/<NomeClassePage>.js e executando ações e asserções com expect

História de Usuário:
${historia}
`;

  console.log("Enviando história de usuário para a Groq...");

  const resposta = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
      body: JSON.stringify({
      model: "openai/gpt-oss-120b",
      temperature: 0.2,
      max_tokens: 4096,
      messages: [
        {
          role: "system",
          content: "Responda sempre exclusivamente com um objeto JSON válido, sem texto antes ou depois e sem blocos markdown.",
        },
        {
          role: "user",
          content: prompt,
        },
      ],
    }),
  });

  if (!resposta.ok) {
    const detalheErro = await resposta.text();
    throw new Error(`Erro na API da Groq (${resposta.status}): ${detalheErro}`);
  }

  const dados = await resposta.json();
  const conteudoJson = dados.choices?.[0]?.message?.content;

  if (!conteudoJson) {
    throw new Error("Resposta da Groq veio vazia.");
  }

  const resultado = extrairJson(conteudoJson);

  salvarArquivo("saida", `${resultado.nomeBase}-groq-cenarios.md`, resultado.cenariosResumo);
  salvarArquivo("features", `${resultado.nomeBase}-groq.feature`, resultado.conteudoFeature);
  salvarArquivo("pages", `${resultado.nomeClassePage}Groq.js`, resultado.conteudoPageObject);
  salvarArquivo("steps", `${resultado.nomeBase}-groq.steps.js`, resultado.conteudoSteps);
  
  console.log("\nEstrutura gerada com sucesso via Groq!");
}

gerarProjetoGroq(historiaUsuario).catch((erro) => {
  console.error("Falha ao executar o agente Groq:", erro.message);
});