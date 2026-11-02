const menu = document.querySelector('.menu-button');
menu?.addEventListener('click', () => {
  const open = menu.getAttribute('aria-expanded') === 'true';
  menu.setAttribute('aria-expanded', String(!open));
  menu.textContent = open ? '☰' : '×';
  document.querySelector('.site-header').classList.toggle('menu-open', !open);
});

const demo = document.querySelector('.demo');
if (demo) {
  const cases = [
    { label: 'Price + usage', msg: "Honestly I can't afford this anymore, and I barely use it.",
      out: { primary_intent: 'price', secondary_intent: 'low_usage', evidence: ["I can't afford this anymore", 'I barely use it'], confidence: 0.96, abstain: false },
      result: 'Rules check: Starter plan eligible, within margin → Offer $9/mo Starter plan', ok: true },
    { label: 'Temporary', msg: 'Only need this again when our project kicks off in January.',
      out: { primary_intent: 'temporary_need', secondary_intent: null, evidence: ['when our project kicks off in January'], confidence: 0.93, abstain: false },
      result: 'Rules check: pause allowed up to 3 months → Offer pause until Jan 1', ok: true },
    { label: 'Product issue', msg: 'The Slack integration keeps breaking. Done fighting it.',
      out: { primary_intent: 'product_issue', secondary_intent: null, evidence: ['The Slack integration keeps breaking'], confidence: 0.9, abstain: false },
      result: 'No discount: a coupon won’t fix a bug → Route to support with priority', ok: true },
    { label: 'Unclear', msg: 'meh',
      out: { primary_intent: 'unknown', secondary_intent: null, evidence: [], confidence: 0.31, abstain: true },
      result: 'Abstained → No offer shown, cancellation proceeds, logged for review', ok: false },
  ];
  const $ = (c) => demo.querySelector(c);
  const tabs = $('.demo-tabs'), msg = $('.demo-msg'), json = $('.demo-json'), status = $('.demo-status'), statusText = $('.demo-status-text'), result = $('.code-result'), resultText = $('.demo-result');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const wait = (ms) => new Promise((r) => setTimeout(r, reduced ? 0 : ms));
  let run = 0, idx = 0, timer;

  const highlight = (o) => JSON.stringify(o, null, 2)
    .replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c])
    .replace(/"(\w+)":/g, '<b>"$1"</b>:');

  cases.forEach((c, i) => {
    const t = document.createElement('button');
    t.type = 'button'; t.className = 'demo-tab'; t.textContent = c.label; t.setAttribute('role', 'tab');
    t.addEventListener('click', () => { clearTimeout(timer); play(i, false); });
    tabs.append(t);
  });

  async function play(i, auto = true) {
    const id = ++run; idx = i; const c = cases[i];
    [...tabs.children].forEach((t, j) => t.setAttribute('aria-selected', String(j === i)));
    msg.textContent = ''; json.innerHTML = ''; result.classList.remove('show', 'warn'); demo.classList.add('typing');
    status.classList.remove('done'); statusText.textContent = 'Customer typing…';
    for (const ch of c.msg) { if (id !== run) return; msg.textContent += ch; await wait(28); }
    demo.classList.remove('typing'); statusText.textContent = 'BRB classifying intent…'; status.classList.add('busy');
    await wait(900); if (id !== run) return;
    status.classList.remove('busy'); status.classList.add('done');
    statusText.textContent = `Classified in ${120 + Math.round(Math.random() * 90)} ms`;
    json.innerHTML = highlight(c.out);
    await wait(600); if (id !== run) return;
    resultText.textContent = c.result; result.querySelector('.check').textContent = c.ok ? '✓' : '!';
    result.classList.toggle('warn', !c.ok); result.classList.add('show');
    if (auto && !reduced) timer = setTimeout(() => play((idx + 1) % cases.length), 4500);
  }

  new IntersectionObserver(([e], o) => { if (e.isIntersecting) { play(0); o.disconnect(); } }, { threshold: 0.4 }).observe(demo);
}
