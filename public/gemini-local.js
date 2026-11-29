// Gemini assistant for the static METU College site.
// The panel sends the whole site digest (site-knowledge.js) to the site worker
// at /api/gemini, which calls Google with the key kept in hosting secrets.
// Nobody types a key here and the key never reaches the browser.
(() => {
  let dialog = document.querySelector('#assistant-dialog');
  let standaloneButton = null;
  if (!dialog) {
    dialog=document.createElement('dialog');dialog.id='assistant-dialog';dialog.className='assistant-dialog gemini-standalone';
    const close=document.createElement('button');close.type='button';close.textContent='×';close.className='gemini-close';close.setAttribute('aria-label','Закрыть / Close');close.addEventListener('click',()=>dialog.close());dialog.append(close);
    standaloneButton=document.createElement('button');standaloneButton.type='button';standaloneButton.className='assistant-launch gemini-launch';standaloneButton.id='assistant-open';standaloneButton.setAttribute('aria-haspopup','dialog');standaloneButton.addEventListener('click',()=>dialog.showModal());document.body.append(dialog,standaloneButton);
  }
  if (dialog.querySelector('.gemini-panel')) return;

  // The original server-side assistant needs /api/assistant, which this build
  // does not expose: replace its panel with this one.
  dialog.querySelectorAll('.ai-panel:not(.gemini-panel)').forEach((node) => node.remove());

  const ENDPOINT = '/api/gemini';
  const knowledge = typeof window.METU_SITE_KNOWLEDGE === 'string' ? window.METU_SITE_KNOWLEDGE : '';
  const sectionCount = (knowledge.match(/### Страница /g) || []).length;
  const root = document.documentElement;

  const text = {
    ru: {
      title: 'ИИ-помощник Gemini',
      ready: 'Спросите о специальностях, поступлении или сервисах колледжа.',
      working: 'Gemini читает сайт и готовит ответ…',
      you: 'Вы',
      assistant: 'Gemini',
      question: 'Ваш вопрос',
      placeholder: 'Например: какие документы нужны для поступления?',
      send: 'Спросить',
      clear: 'Очистить диалог',
      note: 'Ответы строятся только по тексту сайта. Если ответа нет — приёмная комиссия: +7 (778) 165-17-45.',
      nokey: 'Помощник ещё не подключён: ключ Gemini не добавлен в настройках сайта.',
      rate: 'Слишком много вопросов подряд. Подождите минуту и повторите.',
      net: 'Нет связи с помощником. Проверьте интернет и повторите попытку.',
      empty: 'Gemini вернул пустой ответ. Переформулируйте вопрос.',
      error: 'Не удалось получить ответ. Попробуйте ещё раз.',
      offline: 'Помощник работает на опубликованной версии сайта — здесь он недоступен.',
      noKnowledge: 'Не загрузился текст сайта — обновите страницу.'
    },
    en: {
      title: 'Gemini assistant',
      ready: 'Ask about programmes, admission or college services.',
      working: 'Gemini is reading the site and writing an answer…',
      you: 'You',
      assistant: 'Gemini',
      question: 'Your question',
      placeholder: 'For example: which documents do I need?',
      send: 'Ask',
      clear: 'Clear conversation',
      note: 'Answers are based only on the site text. If it is not covered, call admissions: +7 (778) 165-17-45.',
      nokey: 'The assistant is not connected yet: no Gemini key has been added to the site settings.',
      rate: 'Too many questions in a row. Wait a minute and try again.',
      net: 'No connection to the assistant. Check your internet and retry.',
      empty: 'Gemini returned an empty answer. Try rephrasing.',
      error: 'Could not get an answer. Please try again.',
      offline: 'The assistant runs on the published site and is unavailable here.',
      noKnowledge: 'The site text did not load — please reload the page.'
    }
  };
  text.kk = {title:'Gemini ЖИ көмекшісі',ready:'Мамандықтар, оқуға түсу немесе колледж сервистері туралы сұраңыз.',working:'Жауап дайындалып жатыр…',you:'Сіз',assistant:'Gemini',question:'Сұрағыңыз',placeholder:'Мысалы: оқуға түсу үшін қандай құжаттар керек?',send:'Сұрау',clear:'Диалогты тазарту',note:'Жауаптар сайттағы ақпаратқа негізделеді. Қабылдау шарттарын қабылдау комиссиясынан нақтылаңыз.',nokey:'Gemini сервер баптауларында әлі қосылмаған.',rate:'Сұраулар тым көп. Бір минуттан кейін қайталаңыз.',net:'Көмекшімен байланыс жоқ. Интернетті тексеріңіз.',empty:'Жауап бос. Сұрақты басқаша қойып көріңіз.',error:'Жауап алу мүмкін болмады. Қайталап көріңіз.',offline:'Көмекші жарияланған сайтта қолжетімді.',noKnowledge:'Бет жүктелмеді. Бетті жаңартыңыз.'};
  const t = () => text[root.lang] || text.ru;

  // Each state maps to a status line; the panel colours them by data-state.
  const ERROR_STATES = ['rate', 'net', 'empty', 'error', 'nokey', 'offline', 'noKnowledge'];

  const panel = document.createElement('section');
  panel.className = 'ai-panel gemini-panel';
  panel.dataset.noTranslate = '';
  panel.setAttribute('aria-labelledby', 'gemini-title');
  panel.innerHTML = `
    <h3 id="gemini-title"></h3>
    <p class="ai-status gemini-status" role="status" aria-live="polite"></p>
    <div class="ai-chat gemini-chat" role="log" aria-live="polite" hidden></div>
    <form class="ai-form gemini-form">
      <label for="gemini-question"></label>
      <textarea id="gemini-question" rows="3" maxlength="1000" required data-no-translate></textarea>
      <div class="ai-actions">
        <button type="submit" class="btn blue gemini-send"></button>
        <button type="button" class="ai-clear gemini-clear"></button>
      </div>
      <p class="ai-note gemini-note"></p>
    </form>`;
  dialog.append(panel);

  const titleEl = panel.querySelector('#gemini-title');
  const statusEl = panel.querySelector('.gemini-status');
  const chat = panel.querySelector('.gemini-chat');
  const form = panel.querySelector('.gemini-form');
  const questionLabel = panel.querySelector('label[for=gemini-question]');
  const questionEl = panel.querySelector('#gemini-question');
  const sendButton = panel.querySelector('.gemini-send');
  const clearButton = panel.querySelector('.gemini-clear');
  const noteEl = panel.querySelector('.gemini-note');

  let state = 'ready';
  let busy = false;
  let probed = false;
  let history = [];
  let controller = null;

  function paint() {
    const copy = t();
    titleEl.textContent = copy.title;if(standaloneButton)standaloneButton.textContent={ru:'Помощник',kk:'Көмекші',en:'Assistant'}[root.lang]||'Помощник';
    questionLabel.textContent = copy.question;
    questionEl.placeholder = copy.placeholder;
    sendButton.textContent = copy.send;
    clearButton.textContent = copy.clear;
    noteEl.textContent = copy.note;
    statusEl.textContent = copy[state] || copy.ready;
    panel.dataset.state = state;
    panel.dataset.error = ERROR_STATES.includes(state) ? '' : 'false';
  }

  function addMessage(role, body, sources = []) {
    chat.hidden = false;
    const copy = t();
    const item = document.createElement('article');
    item.className = `ai-message ai-message-${role}`;
    const who = document.createElement('strong');
    const paragraph = document.createElement('p');
    who.textContent = role === 'user' ? copy.you : copy.assistant;
    paragraph.textContent = body;
    item.append(who, paragraph);
    if (role === 'assistant' && sources.length) {
      const list = document.createElement('ul');
      for (const source of sources) {try {const url = new URL(source.url, location.origin);if (url.origin !== location.origin) continue;const li=document.createElement('li'),a=document.createElement('a');a.href=url.pathname;a.textContent=source.title;li.append(a);list.append(li)}catch{}}
      item.append(list);
    }
    chat.append(item);
    item.scrollIntoView?.({ block: 'nearest', behavior: 'smooth' });
  }

  async function ask(question) {
    const response = await fetch(ENDPOINT, {
      method: 'POST',
      headers: { 'content-type': 'application/json', accept: 'application/json' },
      body: JSON.stringify({ question, language: root.lang, page: location.pathname, history }),
      signal: controller?.signal
    });
    let data = null;
    try {
      data = await response.json();
    } catch {
      data = null;
    }
    if (response.ok && data && data.answer) return { answer: data.answer, sources: data.sources || [] };
    if (response.status === 429 || data?.error === 'rate') return { error: 'rate' };
    if (response.status === 404 || response.status === 405) return { error: 'offline' };
    if (data?.error === 'nokey' || data?.error === 'badkey' || data?.error === 'denied') {
      return { error: 'nokey' };
    }
    if (data?.error === 'empty') return { error: 'empty' };
    return { error: 'error' };
  }

  // Ask the worker whether a key is configured, so the panel can say so up front.
  async function probe() {
    if (probed) return;
    probed = true;
    try {
      const response = await fetch(ENDPOINT, { headers: { accept: 'application/json' } });
      const data = await response.json().catch(() => null);
      if (busy || history.length) return;
      if (response.ok) state = data?.ready ? 'ready' : 'nokey';
      else if (response.status === 404 || response.status === 405) state = 'offline';
      paint();
    } catch {
      if (!busy && !history.length) {
        state = 'offline';
        paint();
      }
    }
  }

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const question = questionEl.value.trim();
    if (busy || !question) return;

    busy = true;
    controller = new AbortController();
    state = 'working';
    paint();
    sendButton.disabled = true;
    questionEl.disabled = true;
    addMessage('user', question);

    try {
      const result = await ask(question);
      if (result.error) {
        state = result.error;
        return;
      }
      addMessage('assistant', result.answer, result.sources);
      history.push({ role: 'user', content: question }, { role: 'assistant', content: result.answer.slice(0, 2000) });
      history = history.slice(-6);
      questionEl.value = '';
      state = 'ready';
    } catch (error) {
      state = error.name === 'AbortError' ? 'ready' : 'net';
    } finally {
      busy = false;
      controller = null;
      sendButton.disabled = false;
      questionEl.disabled = false;
      paint();
    }
  });

  questionEl.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' && !event.shiftKey && !event.isComposing && event.keyCode !== 229) {
      event.preventDefault();
      if (!busy && questionEl.value.trim()) form.requestSubmit();
    }
  });

  clearButton.addEventListener('click', () => {
    controller?.abort();
    history = [];
    chat.replaceChildren();
    chat.hidden = true;
    questionEl.value = '';
    state = 'ready';
    paint();
  });

  dialog.addEventListener('close', () => controller?.abort());

  let language = root.lang;
  new MutationObserver(() => {
    if (language !== root.lang) {
      language = root.lang;
      paint();
    }
  }).observe(root, { attributes: true, attributeFilter: ['lang'] });

  paint();
  probe();
})();
