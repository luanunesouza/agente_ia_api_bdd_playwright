# language: pt
Funcionalidade: Autenticação de Cliente
  Como um cliente cadastrado na loja virtual
  Quero fazer login usando meu e-mail e senha
  Para acessar minha área de pedidos e acompanhar minhas compras

  Contexto:
    Dado que o cliente está na página de login

  Cenário: Login realizado com sucesso
    Quando o cliente preenche o e-mail "cliente.valido@loja.com"
    E a senha "senhaForte123"
    E clica no botão "Entrar"
    Então deve ser redirecionado para a área de pedidos

  Esquema do Cenário: Validação de formato de e-mail e comprimento de senha
    Quando o cliente preenche o e-mail "<email>"
    E a senha "<senha>"
    E clica no botão "Entrar"
    Então deve visualizar a mensagem de validação de campo "<mensagem>"

    Exemplos:
      | email                  | senha        | mensagem                                |
      | cliente-invalido       | senhaValida1 | Formato de e-mail inválido              |
      | cliente@dominio        | senhaValida1 | Formato de e-mail inválido              |
      | cliente.valido@loja.com| 1234567      | A senha deve ter no mínimo 8 caracteres |

  Cenário: Falha de autenticação por credenciais incorretas
    Quando o cliente preenche o e-mail "cliente.valido@loja.com"
    E a senha "senhaErrada999"
    E clica no botão "Entrar"
    Então deve visualizar a mensagem de erro "E-mail ou senha inválidos"

  Cenário: Bloqueio do botão após 3 tentativas inválidas consecutivas
    Quando o cliente submete credenciais inválidas por 3 vezes consecutivas
    Então o botão "Entrar" deve ficar desabilitado
    E deve visualizar a mensagem de bloqueio "Tentativas excedidas. Tente novamente em 30 segundos."