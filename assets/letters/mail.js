(() => {
  const endpoint = 'https://script.google.com/macros/s/AKfycbyNIRi6ppM-HMlbZZ7WvHpSTh5VmfNSJobwjCXy1h3u-dkxCHQtPuWU71le6zkgzBCE/exec';
  const trigger = document.createElement('button');
  trigger.id = 'letter-open';
  trigger.type = 'button';
  trigger.setAttribute('aria-haspopup','dialog');
  trigger.innerHTML = `<svg viewBox="0 0 90 66" aria-hidden="true" fill="none" stroke="#755d48" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round">
    <path d="M7 17Q44 13 83 16L82 60 8 59Z" fill="#bba27a" opacity=".3" stroke="none"/>
    <path d="M15 17Q20 9 37 10M23 5l9-1M7 24l-5 4" opacity=".65"/>
    <path d="M8 16Q38 14 82 13L84 56Q42 55 9 58Z" fill="#ded5b4"/>
    <path d="M10 57L39 30 51 30 84 56Q45 55 10 57Z" fill="#eee0bf"/>
    <path d="M8 16Q41 13 82 13L48 39Q45 42 41 39Z" fill="#b6bea2"/>
    <path d="M13 18L44 37 76 16M14 54l16-15M79 53L64 41" stroke-width=".9" opacity=".7"/>
    <path d="M38 33q1-6 7-5 7-1 8 6 1 8-7 9-9 0-8-10Z" fill="#ad7057"/>
    <path stroke="#f4dcaf" stroke-width="1.2" d="M46 40l-1-5m-4 0q3-10 9-1Z"/>
  </svg><span></span>`;
  document.querySelector('#name').append(trigger);
  const box = document.createElement('dialog');
  box.id = 'letter-box';
  box.setAttribute('aria-labelledby','letter-to');
  box.innerHTML = `<button type="button" class="close">×</button>
    <form>
      <label id="letter-to" for="letter-text">Dear Charchie,</label>
      <textarea id="letter-text" autofocus required maxlength="2000"></textarea>
      <input name="website" hidden autocomplete="off" tabindex="-1">
      <label class="sender"><span></span><input name="sender" maxlength="60" autocomplete="off"></label>
      <button type="submit"></button>
    </form>
    <div role="status"></div>`;
  document.body.append(box);
  const form = box.querySelector('form'), send = form.querySelector('button');
  const status = box.querySelector('[role=status]'), close = box.querySelector('.close');
  const field = form.querySelector('textarea');
  const t = (en,fr) => document.documentElement.lang === 'fr' ? fr : en;
  function translate() {
    trigger.setAttribute('aria-label', trigger.querySelector('span').textContent =
      t('drop msg to me','laisse-moi un mot'));
    close.setAttribute('aria-label',t('Close','Fermer'));
    box.querySelector('.sender span').textContent = t('From (optional)','De (facultatif)');
    send.textContent = t('Send a letter ↗','Envoyer la lettre ↗');
  }
  translate();
  new MutationObserver(translate).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
  trigger.onclick = () => {
    if (!send.disabled) {
      box.classList.remove('sent');
      status.textContent = '';
    }
    box.showModal();
  };
  close.onclick = () => box.close();
  box.onclick = e => {
    const r = box.getBoundingClientRect();
    if (e.target === box && (e.clientX < r.left || e.clientX > r.right ||
      e.clientY < r.top || e.clientY > r.bottom)) box.close();
  };
  let id;
  form.oninput = () => { id = null; status.textContent = ''; };
  form.onsubmit = async e => {
    e.preventDefault();
    if (send.disabled) return;
    if (!field.value.trim()) { field.focus(); return; }
    if (!endpoint.startsWith('https://script.google.com/')) {
      status.textContent = t('Preview only · inbox not connected.','Aperçu · boîte non connectée.');
      return;
    }
    id ||= Array.from(crypto.getRandomValues(new Uint8Array(16)), x => x.toString(16).padStart(2,'0')).join('');
    send.disabled = field.readOnly = form.sender.readOnly = true;
    status.textContent = t('Sending…','Envoi…');
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 25000);
    try {
      const response = await fetch(endpoint, {
        method:'POST', credentials:'omit', referrerPolicy:'no-referrer', signal:controller.signal,
        body: JSON.stringify({id, name:form.sender.value, message:field.value, website:form.website.value})
      });
      if (!response.ok || (await response.json()).ok !== true) throw Error();
      form.reset();
      id = null;
      box.classList.add('sent');
      status.textContent = t('Letter sent. Thank you!','Lettre envoyée. Merci !');
      if (box.open) close.focus();
    } catch {
      status.textContent = t('Delivery unconfirmed. Please retry in a few seconds.',
        'Envoi non confirmé. Réessaie dans quelques secondes.');
    } finally {
      clearTimeout(timeout);
      send.disabled = field.readOnly = form.sender.readOnly = false;
    }
  };
})();
