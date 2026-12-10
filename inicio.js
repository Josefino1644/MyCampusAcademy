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

function abrirPainel(tipoUsuario) {
  window.location.href = tipoUsuario === 'professor' ? 'professor.html' : 'aluno.html';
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
  const usuario = { nome, tipoUsuario, email };
  sessionStorage.setItem('usuarioLogado', JSON.stringify(usuario));
  abrirPainel(tipoUsuario);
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
  sessionStorage.setItem('usuarioLogado', JSON.stringify({
    nome: usuario.nome,
    tipoUsuario: usuario.tipoUsuario,
    email: usuario.email
  }));
  abrirPainel(usuario.tipoUsuario);
});
