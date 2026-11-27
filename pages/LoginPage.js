export class LoginPage {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    this.page = page;
    this.inputEmail = page.getByLabel('E-mail');
    this.inputSenha = page.getByLabel('Senha');
    this.botaoEntrar = page.getByRole('button', { name: 'Entrar' });
    this.mensagemErroGeral = page.getByRole('alert');
    this.mensagemValidacaoCampo = page.locator('.field-validation-error');
    this.tituloAreaPedidos = page.getByRole('heading', { name: 'Meus Pedidos' });
  }

  async acessar() {
    await this.page.goto('/login');
  }

  async preencherEmail(email) {
    await this.inputEmail.fill(email);
  }

  async preencherSenha(senha) {
    await this.inputSenha.fill(senha);
  }

  async clicarEntrar() {
    await this.botaoEntrar.click();
  }

  async realizarTentativaLogin(email, senha) {
    await this.preencherEmail(email);
    await this.preencherSenha(senha);
    await this.clicarEntrar();
  }
}