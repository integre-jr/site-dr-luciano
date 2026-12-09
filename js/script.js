/* Dr. Luciano Rangel Brasil — interações da landing page */

// Ano no rodapé
document.getElementById('ano').textContent = new Date().getFullYear();

// Fotos que ainda não chegaram: mostra um quadro com o que falta
document.querySelectorAll('img[data-fallback]').forEach((img) => {
  const trocar = () => {
    const box = document.createElement('div');
    box.className = 'foto-pendente';
    box.innerHTML = '<i class="fa-regular fa-image" aria-hidden="true"></i><span></span>';
    box.querySelector('span').textContent = 'Foto pendente: ' + img.dataset.fallback;
    img.replaceWith(box);
  };
  if (img.complete && img.naturalWidth === 0) trocar();
  else img.addEventListener('error', trocar);
});

// Cabeçalho com sombra ao rolar + botão "voltar ao topo"
const header = document.getElementById('header');
const toTop = document.getElementById('toTop');
const aoRolar = () => {
  header.classList.toggle('is-scrolled', window.scrollY > 10);
  toTop.classList.toggle('is-visible', window.scrollY > 600);
};
window.addEventListener('scroll', aoRolar, { passive: true });
aoRolar();
toTop.addEventListener('click', () => window.scrollTo({ top: 0 }));

// Menu do celular
const nav = document.getElementById('nav');
const navToggle = document.getElementById('navToggle');
const abrirMenu = (aberto) => {
  nav.classList.toggle('is-open', aberto);
  navToggle.classList.toggle('is-open', aberto);
  navToggle.setAttribute('aria-expanded', aberto);
  navToggle.setAttribute('aria-label', aberto ? 'Fechar menu' : 'Abrir menu');
  document.body.classList.toggle('no-scroll', aberto);
};
navToggle.addEventListener('click', () => abrirMenu(!nav.classList.contains('is-open')));
nav.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => abrirMenu(false)));
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') abrirMenu(false); });
document.addEventListener('click', (e) => {
  if (nav.classList.contains('is-open') && !nav.contains(e.target) && !navToggle.contains(e.target)) abrirMenu(false);
});

// Link do menu ativo conforme a seção visível
const links = [...document.querySelectorAll('.nav__link')];
const secaoObs = new IntersectionObserver((entradas) => {
  entradas.forEach((e) => {
    if (!e.isIntersecting) return;
    links.forEach((l) => l.classList.toggle('is-active', l.getAttribute('href') === '#' + e.target.id));
  });
}, { rootMargin: '-45% 0px -50% 0px' });
links.forEach((l) => {
  const secao = document.querySelector(l.getAttribute('href'));
  if (secao) secaoObs.observe(secao);
});

// Animações de entrada
const animObs = new IntersectionObserver((entradas) => {
  entradas.forEach((e) => {
    if (!e.isIntersecting) return;
    e.target.style.transitionDelay = (e.target.dataset.delay || 0) + 'ms';
    e.target.classList.add('is-visible');
    animObs.unobserve(e.target);
  });
}, { threshold: 0.15 });
document.querySelectorAll('[data-animate]').forEach((el) => animObs.observe(el));

// Contadores dos números
const semMovimento = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const contObs = new IntersectionObserver((entradas) => {
  entradas.forEach((e) => {
    if (!e.isIntersecting) return;
    contObs.unobserve(e.target);
    if (semMovimento) return;
    const el = e.target, alvo = +el.dataset.count, inicio = performance.now(), dur = 1400;
    const passo = (t) => {
      const p = Math.min((t - inicio) / dur, 1);
      el.textContent = Math.round(alvo * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(passo);
    };
    requestAnimationFrame(passo);
  });
}, { threshold: 0.6 });
document.querySelectorAll('[data-count]').forEach((el) => contObs.observe(el));

// "Conheça o Dr. Luciano": Leia mais / Leia menos
const sobreBtn = document.getElementById('sobreToggle');
const sobreMais = document.getElementById('sobreMais');
sobreBtn.addEventListener('click', () => {
  const aberto = sobreBtn.getAttribute('aria-expanded') !== 'true';
  sobreBtn.setAttribute('aria-expanded', aberto);
  sobreMais.classList.toggle('is-open', aberto);
  sobreMais.setAttribute('aria-hidden', !aberto);
  sobreBtn.querySelector('.sobre__toggle-label').textContent = aberto ? 'Leia menos' : 'Leia mais';
  // Ao recolher, se o botão ficou acima da tela, volta pro início do texto
  if (!aberto && sobreBtn.getBoundingClientRect().top < 0) {
    document.getElementById('sobre').scrollIntoView();
  }
});

// Carrosséis de depoimentos e da galeria (rolagem nativa com snap; setas e pontos só ajudam).
// Usa a posição de cada item, então funciona com itens de larguras diferentes (fotos).
const carrossel = (id, rotulo) => {
  const track = document.getElementById(id + 'Track');
  const cards = [...track.children];
  const dotsBox = document.getElementById(id + 'Dots');
  const prev = document.getElementById(id + 'Prev');
  const next = document.getElementById(id + 'Next');
  const posicao = (c) => c.offsetLeft - cards[0].offsetLeft;
  const maxRolagem = () => track.scrollWidth - track.clientWidth;
  // Páginas = itens que dá para pôr no começo da tela, mais o fim da rolagem
  const totalPaginas = () => cards.filter((c) => posicao(c) < maxRolagem() - 1).length + (maxRolagem() > 1 ? 1 : 0) || 1;
  const paginaAtual = () => {
    if (track.scrollLeft >= maxRolagem() - 1) return totalPaginas() - 1;
    let melhor = 0;
    cards.forEach((c, i) => { if (Math.abs(posicao(c) - track.scrollLeft) < Math.abs(posicao(cards[melhor]) - track.scrollLeft)) melhor = i; });
    return melhor;
  };
  const irPara = (i) => track.scrollTo({ left: Math.min(posicao(cards[Math.max(0, i)]), maxRolagem()) });

  const atualizarControles = () => {
    const atual = paginaAtual(), total = totalPaginas();
    [...dotsBox.children].forEach((b, i) => b.setAttribute('aria-current', i === atual));
    prev.disabled = atual <= 0;
    next.disabled = atual >= total - 1;
  };
  const montarPontos = () => {
    dotsBox.innerHTML = '';
    for (let i = 0; i < totalPaginas(); i++) {
      const b = document.createElement('button');
      b.type = 'button';
      b.setAttribute('aria-label', 'Ir para ' + rotulo + ' ' + (i + 1));
      b.addEventListener('click', () => irPara(i));
      dotsBox.appendChild(b);
    }
    atualizarControles();
  };
  prev.addEventListener('click', () => irPara(paginaAtual() - 1));
  next.addEventListener('click', () => irPara(paginaAtual() + 1));
  let rolando;
  track.addEventListener('scroll', () => {
    cancelAnimationFrame(rolando);
    rolando = requestAnimationFrame(atualizarControles);
  }, { passive: true });
  window.addEventListener('resize', montarPontos);
  window.addEventListener('load', montarPontos); // fotos mudam a largura ao carregar
  montarPontos();
};
carrossel('dep', 'o depoimento');
carrossel('gal', 'a foto');
