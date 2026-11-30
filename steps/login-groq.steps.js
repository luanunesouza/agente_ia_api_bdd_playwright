import { test, expect } from '@playwright/test';
import { Given, When, Then } from '@playwright-bdd/decorators';
import { LoginPage } from '../pages/LoginPage.js';

let loginPage;

Given('que o cliente está na página de login', async ({ page }) => {
  loginPage = new LoginPage(page);
  await page.goto('https://example.com/login');
});

When('ele preenche o e‑mail {string}', async ({}, email) => {
  await loginPage.preencherEmail(email);
});

When('ele preenche a senha {string}', async ({}, senha) => {
  await loginPage.preencherSenha(senha);
});

When('clica no botão Entrar', async () => {
  await loginPage.clicarEntrar();
});

Then('ele deve ser redirecionado para a página de pedidos', async ({ page }) => {
  await expect(page).toHaveURL(/.*\/pedidos/);
});

Then('deve ser exibida a mensagem de erro {string}', async () => {
  const msg = await loginPage.obterMensagemErro();
  expect(msg).toContain('E-mail ou senha inválidos');
});

When('ele tenta login com credenciais inválidas três vezes consecutivas', async ({ page }) => {
  for (let i = 0; i < 3; i++) {
    await loginPage.preencherEmail(`invalid${i}@exemplo.com`);
    await loginPage.preencherSenha('senhaErrada');
    await loginPage.clicarEntrar();
    // aguarda a mensagem de erro para garantir que a tentativa foi processada
    await expect(page).toHaveText('E-mail ou senha inválidos');
  }
});

Then('o botão Entrar deve ficar desabilitado por 30 segundos', async ({ page }) => {
  let bloqueado = await loginPage.estaBotaoBloqueado();
  expect(bloqueado).toBeTruthy();
  // espera o período de bloqueio
  await page.waitForTimeout(30000);
  bloqueado = await loginPage.estaBotaoBloqueado();
  expect(bloqueado).toBeFalsy();
});
