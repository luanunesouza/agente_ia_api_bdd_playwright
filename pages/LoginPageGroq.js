export class LoginPage {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    this.page = page;
    this.emailInput = page.getByLabel('E-mail');
    this.passwordInput = page.getByLabel('Senha');
    this.loginButton = page.getByRole('button', { name: 'Entrar' });
    this.errorMessage = page.getByText('E-mail ou senha inválidos');
  }

  async preencherEmail(email) {
    await this.emailInput.fill(email);
  }

  async preencherSenha(senha) {
    await this.passwordInput.fill(senha);
  }

  async clicarEntrar() {
    await this.loginButton.click();
  }

  async obterMensagemErro() {
    return await this.errorMessage.textContent();
  }

  async estaBotaoBloqueado() {
    return await this.loginButton.isDisabled();
  }
}
