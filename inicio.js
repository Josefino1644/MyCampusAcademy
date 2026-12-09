const formCadastrar = document.getElementById('formCadastrar');
const formEntrar = document.getElementById('formEntrar');

function mostrarMensagem(elementoId, texto, tipo) {
  const mensagem = document.getElementById(elementoId);
  mensagem.textContent = texto;
  mensagem.className = `alert alert-${tipo} mb-3 py-2`;
}

function obterUsuarios() {
  return JSON.parse(localStorage.getItem('usuarios') || '[]');
}

formCadastrar.addEventListener('submit', function (event) {
  event.preventDefault();

  const nome = document.getElementById('nomeCadastro').value.trim();
  const tipoUsuario = document.getElementById('perfilCadastro').value;
  const email = document.getElementById('emailCadastro').value.trim().toLowerCase();
  const senha = document.getElementById('senhaCadastro').value;

  if (!nome || !tipoUsuario || !email || senha.length < 6) {
    mostrarMensagem('cadastroMensagem', 'Preencha todos os campos corretamente.', 'warning');
    return;
  }

  const usuarios = obterUsuarios();

  if (usuarios.some((usuario) => usuario.email === email)) {
    mostrarMensagem('cadastroMensagem', 'Já existe uma conta com este e-mail.', 'warning');
    return;
  }

  usuarios.push({ nome, tipoUsuario, email, senha });
  localStorage.setItem('usuarios', JSON.stringify(usuarios));
  // AQUI TEM QUE TROCAR PARA ONDE É A PROXIMA PAGINA
  window.location.href = 'fantasma.html';
});

formEntrar.addEventListener('submit', function (event) {
  event.preventDefault();

  const email = document.getElementById('loginEmail').value.trim().toLowerCase();
  const senha = document.getElementById('loginSenha').value;
  const usuarios = obterUsuarios();
  const usuario = usuarios.find((item) => item.email === email && item.senha === senha);

  if (!usuario) {
    mostrarMensagem('loginMensagem', 'E-mail ou senha incorretos.', 'danger');
    return;
  }

  mostrarMensagem('loginMensagem', `Bem-vindo, ${usuario.nome}!`, 'success');
  sessionStorage.setItem('usuarioLogado', JSON.stringify(usuario));
  // AQUI TEM QUE TROCAR PARA ONDE É A PROXIMA PAGINA
  window.location.href = 'fantasma.html';
});
