# language: pt
Funcionalidade: Login de cliente
  Como cliente cadastrado na loja virtual
  Quero fazer login usando meu e‑mail e senha
  Para acessar minha área de pedidos e acompanhar minhas compras

  Cenário: Login bem‑sucedido
    Dado que o cliente está na página de login
    Quando ele preenche o e‑mail "cliente@exemplo.com"
    E preenche a senha "senhaSegura123"
    E clica no botão Entrar
    Então ele deve ser redirecionado para a página de pedidos

  Cenário: E‑mail em formato inválido
    Dado que o cliente está na página de login
    Quando ele preenche o e‑mail "cliente-atual"
    E preenche a senha "senhaSegura123"
    E clica no botão Entrar
    Então deve ser exibida a mensagem de erro "E-mail ou senha inválidos"

  Cenário: Senha com menos de 8 caracteres
    Dado que o cliente está na página de login
    Quando ele preenche o e‑mail "cliente@exemplo.com"
    E preenche a senha "curta"
    E clica no botão Entrar
    Então deve ser exibida a mensagem de erro "E-mail ou senha inválidos"

  Cenário: Credenciais incorretas
    Dado que o cliente está na página de login
    Quando ele preenche o e‑mail "cliente@exemplo.com"
    E preenche a senha "senhaErrada123"
    E clica no botão Entrar
    Então deve ser exibida a mensagem de erro "E‑mail ou senha inválidos"

  Cenário: Bloqueio após 3 tentativas inválidas
    Dado que o cliente está na página de login
    Quando ele tenta login com credenciais inválidas três vezes consecutivas
    Então o botão Entrar deve ficar desabilitado por 30 segundos