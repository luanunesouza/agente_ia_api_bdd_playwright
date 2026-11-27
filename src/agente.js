import { GoogleGenAI, Type } from "@google/genai";
import fs from "fs";
import path from "path";
import "dotenv/config";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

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

// Esquema JSON para garantir que o Gemini devolva cada arquivo separado
const esquemaArquivosQA = {
  type: Type.OBJECT,
  properties: {
    nomeBase: {
      type: Type.STRING,
      description: "Nome curto em kebab-case da funcionalidade, ex: login, carrinho-compras",
    },
    nomeClassePage: {
      type: Type.STRING,
      description: "Nome da classe Page Object em PascalCase, ex: LoginPage",
    },
    cenariosResumo: {
      type: Type.STRING,
      description: "Lista resumida em Markdown dos cenários positivos, negativos e casos de borda mapeados",
    },
    conteudoFeature: {
      type: Type.STRING,
      description: "Conteúdo completo do arquivo .feature em Gherkin em português (# language: pt)",
    },
    conteudoPageObject: {
      type: Type.STRING,
      description: "Código JavaScript ES Module da classe Page Object para Playwright",
    },
    conteudoSteps: {
      type: Type.STRING,
      description: "Código JavaScript ES Module dos steps usando playwright-bdd e importando o Page Object",
    },
  },
  required: [
    "nomeBase",
    "nomeClassePage",
    "cenariosResumo",
    "conteudoFeature",
    "conteudoPageObject",
    "conteudoSteps",
  ],
};

async function chamarGeminiComRetry(prompt, tentativas = 3) {
  for (let i = 1; i <= tentativas; i++) {
    try {
      return await ai.models.generateContent({
        model: "gemini-3.8-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: esquemaArquivosQA,
        },
      });
    } catch (erro) {
      const temporario = erro.status === 503 || erro.status === 429;
      if (!temporario || i === tentativas) throw erro;

      const esperaSegundos = i * 5;
      console.log(`⚠️ Servidor ocupado (erro ${erro.status}). Tentando novamente em ${esperaSegundos}s... (${i}/${tentativas})`);
      await new Promise((resolve) => setTimeout(resolve, esperaSegundos * 1000));
    }
  }
}

function salvarArquivo(pasta, nomeArquivo, conteudo) {
  const caminhoPasta = path.join(process.cwd(), pasta);
  if (!fs.existsSync(caminhoPasta)) {
    fs.mkdirSync(caminhoPasta, { recursive: true });
  }
  const caminhoCompleto = path.join(caminhoPasta, nomeArquivo);
  fs.writeFileSync(caminhoCompleto, conteudo, "utf-8");
  console.log(`📄 Criado: ${path.join(pasta, nomeArquivo)}`);
}

async function gerarProjetoBDDPlaywright(historia) {
  const prompt = `
Você é um Arquiteto de Automação de Testes especialista em BDD (Gherkin em português) e Playwright com JavaScript (ES Modules).

A partir da História de Usuário abaixo, gere os artefatos completos seguindo rigorosamente estas regras:
1. **conteudoFeature**:
   - Comece com "# language: pt" na primeira linha.
   - Use "Funcionalidade:", "Contexto:" (se aplicável), "Cenário:" ou "Esquema do Cenário:", "Dado", "Quando", "Então", "E".
   - Cubra caminhos felizes, validações de campos, mensagens de erro e bloqueio por tentativas.

2. **conteudoPageObject**:
   - Crie uma classe JavaScript (export class NomePage) que recebe \`page\` no construtor.
   - Encapsule todos os locators no construtor usando seletores semânticos do Playwright (\`getByLabel\`, \`getByRole\`, \`getByText\`).
   - Crie métodos de ação claros (ex.: \`acessar()\`, \`preencherEmail(email)\`, \`clicarEntrar()\`) e getters/métodos de verificação.
   - Não coloque asserções (\`expect\`) dentro da Page Object; deixe as asserções nos steps.

3. **conteudoSteps**:
   - Use ES Modules (\`import { expect } from '@playwright/test';\` e \`import { createBdd } from 'playwright-bdd';\`).
   - Extraia \`const { Given, When, Then } = createBdd();\` (você pode mapear em português usando \`Given\`, \`When\`, \`Then\`, pois o playwright-bdd casa os textos em português da .feature automaticamente).
   - Importe a classe Page Object de \`../pages/<NomeClassePage>.js\`.
   - Instancie a Page Object dentro dos steps usando a fixture \`{ page }\` e faça as asserções com \`expect\`.

História de Usuário:
${historia}
`;

  console.log("🤖 Gerando arquitetura BDD + Page Objects + Steps...");

  const response = await chamarGeminiComRetry(prompt);
  const resultado = JSON.parse(response.text);

  salvarArquivo("saida", `${resultado.nomeBase}-cenarios.md`, resultado.cenariosResumo);
  salvarArquivo("features", `${resultado.nomeBase}.feature`, resultado.conteudoFeature);
  salvarArquivo("pages", `${resultado.nomeClassePage}.js`, resultado.conteudoPageObject);
  salvarArquivo("steps", `${resultado.nomeBase}.steps.js`, resultado.conteudoSteps);

  console.log("\n✅ Estrutura gerada com sucesso!");
}

gerarProjetoBDDPlaywright(historiaUsuario);