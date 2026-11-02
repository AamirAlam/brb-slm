const menu = document.querySelector('.menu-button');
menu?.addEventListener('click', () => {
  const open = menu.getAttribute('aria-expanded') === 'true';
  menu.setAttribute('aria-expanded', String(!open));
  menu.textContent = open ? '☰' : '×';
  document.querySelector('.site-header').classList.toggle('menu-open', !open);
});

const demo = document.querySelector('.demo');
if (demo) {
  const INTENTS = { price: ['Price', 'coral'], low_usage: ['Low usage', 'gold'], temporary: ['Temporary need', 'blue'], product_issue: ['Product issue', 'green'], unknown: ['Unclear', 'grey'] };
  const cases = [
    { label: 'Price + usage', msg: "Honestly I can't afford this anymore, and I barely use it.",
      spans: [["can't afford this anymore", 'price'], ['barely use it', 'low_usage']],
      scores: { price: 0.96, low_usage: 0.81, temporary: 0.06, product_issue: 0.03, unknown: 0.02 }, conf: 0.96,
      rules: [['Starter plan available', 1], ['Customer eligible for downgrade', 1], ['Stays above margin floor', 1]],
      offer: ['↓', 'Suggested alternative', 'Switch to Starter at $9/mo'] },
    { label: 'Temporary', msg: 'Only need this again when our project kicks off in January.',
      spans: [['when our project kicks off in January', 'temporary']],
      scores: { price: 0.04, low_usage: 0.22, temporary: 0.93, product_issue: 0.02, unknown: 0.03 }, conf: 0.93,
      rules: [['Pausing enabled by merchant', 1], ['Pause ≤ 3 months', 1], ['No discount needed', 1]],
      offer: ['❚❚', 'Suggested alternative', 'Pause until January 1'] },
    { label: 'Product issue', msg: 'The Slack integration keeps breaking. Done fighting it.',
      spans: [['Slack integration keeps breaking', 'product_issue']],
      scores: { price: 0.03, low_usage: 0.05, temporary: 0.02, product_issue: 0.9, unknown: 0.04 }, conf: 0.9,
      rules: [['Discount would not fix this', 0], ['Support available now', 1], ['Priority ticket allowed', 1]],
      offer: ['✦', 'No coupon — real help', 'Escalate to support, priority'] },
    { label: 'Unclear', msg: 'meh',
      spans: [],
      scores: { price: 0.18, low_usage: 0.21, temporary: 0.09, product_issue: 0.12, unknown: 0.31 }, conf: 0.31,
      rules: [['Confidence below threshold', 0], ['No offer will be shown', 0], ['Logged for human review', 1]],
      offer: ['?', 'Model abstained', 'No offer. Cancellation proceeds.'], warn: true },
  ];
  const $ = (c) => demo.querySelector(c);
  const tabs = $('.demo-tabs'), msg = $('.demo-msg'), bars = $('.bars'), conf = $('.conf'), rules = $('.rules'), steps = [...demo.querySelectorAll('.pipe li')];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const wait = (ms) => new Promise((r) => setTimeout(r, reduced ? 0 : ms));
  const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  let run = 0, idx = 0, timer;

  cases.forEach((c, i) => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'demo-tab'; b.textContent = c.label; b.setAttribute('role', 'tab');
    b.addEventListener('click', () => { clearTimeout(timer); play(i, false); });
    tabs.append(b);
  });

  const setStep = (n) => steps.forEach((s, i) => { s.classList.toggle('on', i === n); s.classList.toggle('past', i < n); });
  const show = (cls, on) => $(cls).classList.toggle('show', on);

  async function play(i, auto = true) {
    const id = ++run, c = cases[i]; idx = i;
    const alive = () => id === run;
    [...tabs.children].forEach((t, j) => t.setAttribute('aria-selected', String(j === i)));
    ['.stage-intent', '.stage-rules', '.stage-offer'].forEach((s) => show(s, false));
    demo.classList.remove('warn'); msg.textContent = ''; rules.innerHTML = ''; conf.textContent = '';
    bars.innerHTML = Object.keys(INTENTS).map((k) => `<div class="bar ${INTENTS[k][1]}" data-k="${k}"><span>${INTENTS[k][0]}</span><i><b></b></i><em>0%</em></div>`).join('');

    setStep(0); demo.classList.add('typing');
    for (const ch of c.msg) { if (!alive()) return; msg.textContent += ch; await wait(26); }
    demo.classList.remove('typing'); await wait(300); if (!alive()) return;

    setStep(1); show('.stage-intent', true);
    let html = esc(c.msg);
    c.spans.forEach(([t, k]) => { html = html.replace(esc(t), `<mark class="${INTENTS[k][1]}">${esc(t)}</mark>`); });
    msg.innerHTML = html;
    await wait(250); if (!alive()) return;
    const top = Object.entries(c.scores).sort((a, b) => b[1] - a[1]);
    bars.querySelectorAll('.bar').forEach((el) => {
      const v = c.scores[el.dataset.k];
      el.querySelector('b').style.width = `${v * 100}%`;
      el.querySelector('em').textContent = `${Math.round(v * 100)}%`;
      if (!c.warn && el.dataset.k === top[0][0]) el.classList.add('top');
      else if (!c.warn && el.dataset.k === top[1][0] && top[1][1] > 0.5) el.classList.add('second');
      else el.classList.add('dim');
    });
    conf.textContent = c.warn ? `· confidence ${Math.round(c.conf * 100)}% — too unsure` : `· confidence ${Math.round(c.conf * 100)}%`;
    conf.classList.toggle('low', !!c.warn);
    await wait(1100); if (!alive()) return;

    setStep(2); show('.stage-rules', true);
    for (const [txt, ok] of c.rules) {
      if (!alive()) return;
      const li = document.createElement('li'); li.className = ok ? 'ok' : 'no';
      li.innerHTML = `<span>${ok ? '✓' : '✕'}</span>${esc(txt)}`; rules.append(li);
      await wait(380);
    }
    await wait(250); if (!alive()) return;

    setStep(3); demo.classList.toggle('warn', !!c.warn);
    $('.offer-icon').textContent = c.offer[0]; $('.offer-kicker').textContent = c.offer[1]; $('.offer-title').textContent = c.offer[2];
    show('.stage-offer', true);
    if (auto && !reduced) timer = setTimeout(() => play((idx + 1) % cases.length), 4200);
  }

  new IntersectionObserver(([e], o) => { if (e.isIntersecting) { play(0); o.disconnect(); } }, { threshold: 0.4 }).observe(demo);
}
