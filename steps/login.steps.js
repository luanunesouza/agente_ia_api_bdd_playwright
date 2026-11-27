import { expect } from '@playwright/test';
import { createBdd } from 'playwright-bdd';
import { LoginPage } from '../pages/LoginPage.js';

const { Given, When, Then } = createBdd();

Given('que o cliente está na página de login', async ({ page }) => {
  const loginPage = new LoginPage(page);
  await loginPage.acessar();
});

When('o cliente preenche o e-mail {string}', async ({ page }, email) => {
  const loginPage = new LoginPage(page);
  await loginPage.preencherEmail(email);
});

When('a senha {string}', async ({ page }, senha) => {
  const loginPage = new LoginPage(page);
  await loginPage.preencherSenha(senha);
});

When('clica no botão {string}', async ({ page }) => {
  const loginPage = new LoginPage(page);
  await loginPage.clicarEntrar();
});

When('o cliente submete credenciais inválidas por {int} vezes consecutivas', async ({ page }, tentativas) => {
  const loginPage = new LoginPage(page);
  for (let i = 0; i < tentativas; i++) {
    await loginPage.realizarTentativaLogin('usuario.invalido@loja.com', 'senhaErrada123');
  }
});

Then('deve ser redirecionado para a área de pedidos', async ({ page }) => {
  const loginPage = new LoginPage(page);
  await expect(page).toHaveURL(/.*\/pedidos/);
  await expect(loginPage.tituloAreaPedidos).toBeVisible();
});

Then('deve visualizar a mensagem de validação de campo {string}', async ({ page }, mensagem) => {
  const loginPage = new LoginPage(page);
  await expect(loginPage.mensagemValidacaoCampo).toHaveText(mensagem);
});

Then('deve visualizar a mensagem de erro {string}', async ({ page }, mensagem) => {
  const loginPage = new LoginPage(page);
  await expect(loginPage.mensagemErroGeral).toBeVisible();
  await expect(loginPage.mensagemErroGeral).toHaveText(mensagem);
});

Then('o botão {string} deve ficar desabilitado', async ({ page }) => {
  const loginPage = new LoginPage(page);
  await expect(loginPage.botaoEntrar).toBeDisabled();
});

Then('deve visualizar a mensagem de bloqueio {string}', async ({ page }, mensagem) => {
  const loginPage = new LoginPage(page);
  await expect(loginPage.mensagemErroGeral).toContainText(mensagem);
});