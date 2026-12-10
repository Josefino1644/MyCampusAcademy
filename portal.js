const profileType = document.body.dataset.profile;
const currentUser = JSON.parse(sessionStorage.getItem('usuarioLogado') || 'null');
const opportunityKey = 'myacademy-oportunidades';
const applicationsKey = 'myacademy-candidaturas';

if (!currentUser || currentUser.tipoUsuario !== profileType) {
  window.location.replace('teste.html');
} else {
  startPortal();
}

function startPortal() {
  document.querySelectorAll('[data-user-name]').forEach((element) => {
    element.textContent = currentUser.nome;
  });
  document.querySelectorAll('[data-user-initial]').forEach((element) => {
    element.textContent = (currentUser.nome || 'M').trim().charAt(0).toUpperCase();
  });

  seedOpportunities();
  bindFilters();
  bindSearch();
  bindLogout();
  if (profileType === 'aluno') bindApplications();
  if (profileType === 'professor') bindOpportunityForm();
  renderFeed();

  window.addEventListener('storage', renderFeed);
}

function readArray(key) {
  try {
    const value = JSON.parse(localStorage.getItem(key) || '[]');
    return Array.isArray(value) ? value : [];
  } catch {
    return [];
  }
}

function saveArray(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

function seedOpportunities() {
  if (readArray(opportunityKey).length) return;

  saveArray(opportunityKey, [
    {
      id: 'myacademy-demo-pesquisa',
      title: 'Estágio em pesquisa e inovação',
      organization: 'Laboratório de Projetos Aplicados',
      location: 'São Paulo, SP',
      modality: 'Híbrida',
      description: 'Participe de um grupo multidisciplinar que transforma desafios da comunidade em protótipos e pesquisas. A experiência inclui orientação semanal e apresentação dos resultados.',
      skills: ['Pesquisa', 'Trabalho em equipe', 'Prototipagem'],
      creatorName: 'Prof. Marina Costa',
      creatorEmail: 'marina@myacademy.edu',
      createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
      candidates: []
    },
    {
      id: 'myacademy-demo-web',
      title: 'Projeto colaborativo: produto digital',
      organization: 'Núcleo de Tecnologia e Sociedade',
      location: 'Remoto',
      modality: 'Remota',
      description: 'Uma oportunidade para estudantes que queiram colaborar na descoberta, prototipagem e validação de uma solução digital com impacto social.',
      skills: ['UX/UI', 'Desenvolvimento web', 'Comunicação'],
      creatorName: 'Prof. Rafael Nunes',
      creatorEmail: 'rafael@myacademy.edu',
      createdAt: new Date(Date.now() - 86400000 * 4).toISOString(),
      candidates: []
    }
  ]);
}

function bindFilters() {
  document.querySelectorAll('[data-feed-filter]').forEach((button) => {
    button.addEventListener('click', () => {
      document.querySelectorAll('[data-feed-filter]').forEach((filter) => {
        const isSelected = filter.dataset.feedFilter === button.dataset.feedFilter;
        filter.classList.toggle('is-active', isSelected);
        filter.setAttribute('aria-pressed', String(isSelected));
      });
      renderFeed();
    });
  });
}

function bindSearch() {
  document.getElementById('feedSearch').addEventListener('input', renderFeed);
}

function bindLogout() {
  document.querySelector('[data-logout]').addEventListener('click', () => {
    sessionStorage.removeItem('usuarioLogado');
    window.location.href = 'teste.html';
  });
}

function bindApplications() {
  document.getElementById('feedList').addEventListener('click', (event) => {
    const button = event.target.closest('[data-join-opportunity]');
    if (!button) return;

    const opportunities = readArray(opportunityKey);
    const opportunity = opportunities.find((item) => item.id === button.dataset.joinOpportunity);
    if (!opportunity) return;

    opportunity.candidates = Array.isArray(opportunity.candidates) ? opportunity.candidates : [];
    if (!opportunity.candidates.includes(currentUser.email)) {
      opportunity.candidates.push(currentUser.email);
      saveArray(opportunityKey, opportunities);
      showToast('Sua candidatura foi registrada. Boa sorte!');
    }
    renderFeed();
  });
}

function bindOpportunityForm() {
  const dialog = document.getElementById('opportunityDialog');
  const form = document.getElementById('opportunityForm');

  document.querySelectorAll('[data-open-form], #openOpportunityForm').forEach((button) => {
    button.addEventListener('click', () => dialog.showModal());
  });
  document.getElementById('closeOpportunityForm').addEventListener('click', () => dialog.close());
  document.getElementById('cancelOpportunityForm').addEventListener('click', () => dialog.close());

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const formData = new FormData(form);
    const opportunities = readArray(opportunityKey);
    opportunities.unshift({
      id: `opp-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      title: formData.get('title').trim(),
      organization: formData.get('organization').trim(),
      location: formData.get('location').trim(),
      modality: formData.get('modality'),
      description: formData.get('description').trim(),
      skills: formData.get('skills').split(',').map((skill) => skill.trim()).filter(Boolean),
      creatorName: currentUser.nome,
      creatorEmail: currentUser.email,
      createdAt: new Date().toISOString(),
      candidates: []
    });
    saveArray(opportunityKey, opportunities);
    form.reset();
    dialog.close();
    document.querySelectorAll('[data-feed-filter]').forEach((filter) => {
      const isAll = filter.dataset.feedFilter === 'all';
      filter.classList.toggle('is-active', isAll);
      filter.setAttribute('aria-pressed', String(isAll));
    });
    renderFeed();
    showToast('Oportunidade publicada no feed.');
  });
}

function renderFeed() {
  const feed = document.getElementById('feedList');
  if (!feed) return;

  const filter = document.querySelector('[data-feed-filter].is-active')?.dataset.feedFilter || 'all';
  const query = document.getElementById('feedSearch').value.trim().toLocaleLowerCase('pt-BR');
  let opportunities = readArray(opportunityKey);

  if (profileType === 'aluno' && filter === 'applied') {
    opportunities = opportunities.filter((item) => (item.candidates || []).includes(currentUser.email));
  }
  if (profileType === 'professor' && filter === 'mine') {
    opportunities = opportunities.filter((item) => item.creatorEmail === currentUser.email);
  }
  if (query) {
    opportunities = opportunities.filter((item) => [item.title, item.organization, item.location, item.description, ...(item.skills || [])]
      .join(' ').toLocaleLowerCase('pt-BR').includes(query));
  }

  feed.replaceChildren(...opportunities.map(createOpportunityCard));
  document.getElementById('emptyFeed').hidden = opportunities.length > 0;
  updateProfileStats();
}

function createOpportunityCard(opportunity) {
  const card = createElement('article', 'post-card');
  const header = createElement('div', 'post-header');
  const avatar = createElement('span', 'post-avatar', (opportunity.creatorName || 'P').trim().charAt(0).toUpperCase());
  avatar.setAttribute('aria-hidden', 'true');
  const authorBlock = createElement('div');
  authorBlock.append(
    createElement('div', 'post-author', opportunity.creatorName || 'Professor MyAcademy'),
    createElement('div', 'post-byline', `Professor · ${formatDate(opportunity.createdAt)}`)
  );
  header.append(avatar, authorBlock, createElement('span', 'post-type', 'Estágio / projeto'));

  const detailList = createElement('div', 'post-details');
  detailList.append(
    createElement('span', 'post-detail', opportunity.organization),
    createElement('span', 'post-detail', opportunity.location),
    createElement('span', 'post-detail', opportunity.modality)
  );

  card.append(
    header,
    createElement('h2', 'post-title', opportunity.title),
    createElement('p', 'post-description', opportunity.description),
    detailList
  );

  const tags = createElement('div', 'post-tags');
  (opportunity.skills || []).forEach((skill) => tags.append(createElement('span', 'post-tag', skill)));
  if (tags.childElementCount) card.append(tags);

  const footer = createElement('div', 'post-footer');
  const candidateCount = (opportunity.candidates || []).length;
  if (profileType === 'aluno') {
    const applied = (opportunity.candidates || []).includes(currentUser.email);
    footer.append(
      createElement('span', 'candidate-count', candidateCount ? `${candidateCount} estudante${candidateCount === 1 ? '' : 's'} inscrito${candidateCount === 1 ? '' : 's'}` : 'Inscrições abertas')
    );
    const joinButton = createElement('button', 'join-button', applied ? 'Candidatado' : 'Quero participar');
    joinButton.type = 'button';
    joinButton.disabled = applied;
    joinButton.dataset.joinOpportunity = opportunity.id;
    footer.append(joinButton);
  } else {
    footer.append(createElement('span', 'candidate-count', `${candidateCount} estudante${candidateCount === 1 ? '' : 's'} interessado${candidateCount === 1 ? '' : 's'}`));
  }
  card.append(footer);
  return card;
}

function updateProfileStats() {
  const opportunities = readArray(opportunityKey);
  const applications = opportunities.filter((item) => (item.candidates || []).includes(currentUser.email)).length;
  const openCount = document.getElementById('openOpportunityCount');
  const applicationCount = document.getElementById('applicationCount');
  const publishedCount = document.getElementById('publishedCount');
  const candidateCount = document.getElementById('candidateCount');

  if (openCount) openCount.textContent = opportunities.length;
  if (applicationCount) applicationCount.textContent = applications;
  if (publishedCount) publishedCount.textContent = opportunities.filter((item) => item.creatorEmail === currentUser.email).length;
  if (candidateCount) {
    candidateCount.textContent = opportunities
      .filter((item) => item.creatorEmail === currentUser.email)
      .reduce((total, item) => total + (item.candidates || []).length, 0);
  }
}

function createElement(tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text !== undefined) element.textContent = text;
  return element;
}

function formatDate(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'recentemente';
  return new Intl.DateTimeFormat('pt-BR', { day: 'numeric', month: 'short' }).format(date);
}

function showToast(message) {
  const toast = document.getElementById('toastMessage');
  toast.textContent = message;
  toast.classList.add('is-visible');
  window.clearTimeout(showToast.timeoutId);
  showToast.timeoutId = window.setTimeout(() => toast.classList.remove('is-visible'), 2800);
}