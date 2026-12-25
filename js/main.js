/* Behaviour for every component. No libraries.
   Each block looks for its own data attribute and does nothing if it is absent,
   so this one file can be loaded on any page. */

const $ = (selector, scope = document) => scope.querySelector(selector);
const $$ = (selector, scope = document) => [...scope.querySelectorAll(selector)];

/* Toast: toast('Disalin') ------------------------------------------- */

const toastRegion = document.createElement('div');
toastRegion.className = 'toast-region';
toastRegion.setAttribute('role', 'status');
document.body.append(toastRegion);

function toast(message, duration = 4000) {
  const item = document.createElement('p');
  item.className = 'toast';
  item.textContent = message;
  toastRegion.replaceChildren(item);
  setTimeout(() => item.remove(), duration);
}
window.toast = toast;

$$('[data-toast]').forEach((button) =>
  button.addEventListener('click', () => toast(button.dataset.toast)));

/* Reader settings: text size, easy reading -------------------- */

$$('[data-pref]').forEach((input) => {
  const key = input.dataset.pref;
  const root = document.documentElement;
  const isSwitch = input.type === 'checkbox';
  const fallback = { text: 'normal', reading: 'normal' }[key];
  const current = root.dataset[key] || fallback;

  input.checked = input.value === current;
  input.addEventListener('change', () => {
    const value = isSwitch && !input.checked ? fallback : input.value;
    root.dataset[key] = value;
    // Keep every copy of this setting in step
    $$(`[data-pref="${key}"]`).forEach((other) => { other.checked = other.value === value; });
    try { localStorage.setItem('sbp-' + key, value); } catch (e) { /* not saved, still applied */ }
  });
});

/* Disclosure: a button that shows or hides the element in aria-controls */

const disclosures = $$('[data-disclosure]').map((button) => {
  const panel = document.getElementById(button.getAttribute('aria-controls'));
  const set = (open) => {
    button.setAttribute('aria-expanded', String(open));
    if (button.dataset.disclosure === 'menu') panel.toggleAttribute('data-open', open);
    else panel.hidden = !open;
  };
  const isOpen = () => button.getAttribute('aria-expanded') === 'true';
  button.addEventListener('click', () => {
    const next = !isOpen();
    disclosures.forEach((item) => item.set(false));
    set(next);
  });
  panel.addEventListener('click', (event) => { if (event.target.closest('a')) set(false); });
  return { button, panel, set, isOpen };
});

document.addEventListener('click', (event) => {
  disclosures.forEach(({ button, panel, set }) => {
    if (!button.contains(event.target) && !panel.contains(event.target)) set(false);
  });
});

document.addEventListener('keydown', (event) => {
  if (event.key !== 'Escape') return;
  const open = disclosures.find((item) => item.isOpen());
  if (open) { open.set(false); open.button.focus(); }
});

/* Navigation: mark the section being read ---------------------------- */

const spyLinks = $$('[data-spy] a[href^="#"]');
if (spyLinks.length) {
  const observer = new IntersectionObserver((entries) => {
    entries.filter((entry) => entry.isIntersecting).forEach((entry) => {
      spyLinks.forEach((link) => {
        const on = link.hash === '#' + entry.target.id;
        if (!on) { link.removeAttribute('aria-current'); return; }
        link.setAttribute('aria-current', 'true');
        // In a swipeable menu, bring the current item into view
        const list = link.closest('ul');
        if (list.scrollWidth > list.clientWidth) {
          const offset = link.getBoundingClientRect().left - list.getBoundingClientRect().left;
          list.scrollBy({ left: offset - 16, behavior: 'smooth' });
        }
      });
    });
  }, { rootMargin: '-30% 0px -65%' });
  $$('main section[id]').forEach((section) => observer.observe(section));
}

/* Quick exit: button, or Shift pressed three times ------------------- */
/* This swaps the current page out of the Back button. It cannot erase the
   browser's history, and the site should say so. */

function quickExit() {
  document.body.hidden = true;
  $$('form').forEach((form) => form.reset());
  location.replace('https://www.google.com/');
}

const exitButtons = $$('[data-quick-exit]');
exitButtons.forEach((button) => button.addEventListener('click', quickExit));

if (exitButtons.length) {
  let presses = 0;
  let timer;
  document.addEventListener('keyup', (event) => {
    if (event.key !== 'Shift') { presses = 0; return; }
    presses += 1;
    clearTimeout(timer);
    timer = setTimeout(() => { presses = 0; }, 1000);
    if (presses === 3) quickExit();
  });
}

/* Read aloud: <button data-read="#id" hidden> ------------------------ */
/* The button only appears if the device has a Malay (or Indonesian) voice. */

if ('speechSynthesis' in window) {
  const synth = window.speechSynthesis;
  let active = null;

  const stop = () => {
    if (active) $('[data-read-label]', active).textContent = 'Dengar';
    active = null;
    synth.cancel();
  };

  const setUp = () => {
    const voices = synth.getVoices();
    const voice = voices.find((v) => v.lang.startsWith('ms')) || voices.find((v) => v.lang.startsWith('id'));
    $$('[data-read]').forEach((button) => {
      button.hidden = !voice;
      button.onclick = () => {
        const wasActive = active === button;
        stop();
        if (wasActive) return;
        const speech = new SpeechSynthesisUtterance($(button.dataset.read).innerText);
        speech.voice = voice;
        speech.lang = voice.lang;
        speech.rate = 0.9;
        speech.onend = () => { if (active === button) stop(); };
        active = button;
        $('[data-read-label]', button).textContent = 'Berhenti';
        synth.speak(speech);
      };
    });
  };
  setUp();
  synth.addEventListener?.('voiceschanged', setUp);
  window.addEventListener('pagehide', stop);
}

/* Tabs: arrow keys, Home and End ------------------------------------- */

$$('[role="tablist"]').forEach((list) => {
  const tabs = $$('[role="tab"]', list);
  const select = (tab, focus = true) => {
    tabs.forEach((item) => {
      const on = item === tab;
      item.setAttribute('aria-selected', String(on));
      item.tabIndex = on ? 0 : -1;
      document.getElementById(item.getAttribute('aria-controls')).hidden = !on;
    });
    if (focus) tab.focus();
  };
  tabs.forEach((tab) => tab.addEventListener('click', () => select(tab)));
  list.addEventListener('keydown', (event) => {
    const index = tabs.indexOf(document.activeElement);
    const next = {
      ArrowRight: (index + 1) % tabs.length,
      ArrowLeft: (index - 1 + tabs.length) % tabs.length,
      Home: 0,
      End: tabs.length - 1,
    }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    select(tabs[next]);
  });
  select(tabs.find((tab) => tab.getAttribute('aria-selected') === 'true') || tabs[0], false);
});

/* Dialog: data-dialog-open="id" and data-dialog-close ---------------- */

$$('[data-dialog-open]').forEach((button) =>
  button.addEventListener('click', () => document.getElementById(button.dataset.dialogOpen).showModal()));
// Clicking the dark area outside also closes it
$$('dialog').forEach((dialog) =>
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog || event.target.closest('[data-dialog-close]')) dialog.close();
  }));

/* Button loading state ----------------------------------------------- */

function setBusy(button, label) {
  const original = button.innerHTML;
  button.setAttribute('aria-busy', 'true');
  button.textContent = label;
  return () => {
    button.removeAttribute('aria-busy');
    button.innerHTML = original;
  };
}

$$('[data-loading]').forEach((button) =>
  button.addEventListener('click', () => {
    if (button.getAttribute('aria-busy')) return;
    const done = setBusy(button, button.dataset.loading);
    setTimeout(done, 2000);
  }));

/* Character counter -------------------------------------------------- */

$$('[data-count]').forEach((output) => {
  const input = document.getElementById(output.dataset.count);
  const update = () => { output.textContent = `${input.maxLength - input.value.length} aksara lagi`; };
  input.addEventListener('input', update);
  input.form?.addEventListener('reset', () => setTimeout(update));
  update();
});

/* Validation --------------------------------------------------------- */
/* Put data-error="message" on a .field that must be filled in.
   Checks run on submit or Next, never while someone is still typing. */

function checkField(field) {
  const controls = $$('input, select, textarea', field);
  const first = controls[0];
  const isGroup = ['radio', 'checkbox'].includes(first.type);
  const empty = isGroup ? !controls.some((c) => c.checked) : !first.value.trim();
  const malformed = !isGroup && !empty && !first.validity.valid;
  const message = empty ? field.dataset.error : malformed ? field.dataset.errorFormat || field.dataset.error : '';

  let error = $('.field__error', field);
  if (!message) {
    error?.remove();
    controls.forEach((c) => c.removeAttribute('aria-invalid'));
    return null;
  }
  if (!error) {
    error = document.createElement('p');
    error.className = 'field__error';
    error.id = (first.id || first.name) + '-error';
    error.innerHTML = '<span class="icon icon--alert" aria-hidden="true"></span><span></span>';
    // Above the choices or input, so a phone keyboard does not cover it
    const target = isGroup ? $('.choices, .check', field) : first.closest('.select') || first;
    target.before(error);
    controls.forEach((c) => {
      const ids = new Set((c.getAttribute('aria-describedby') || '').split(' ').filter(Boolean));
      c.setAttribute('aria-describedby', [...ids.add(error.id)].join(' '));
    });
  }
  error.lastElementChild.textContent = message;
  controls.forEach((c) => c.setAttribute('aria-invalid', 'true'));
  return { control: first, message };
}

function validate(scope) {
  return $$('[data-error]', scope).map(checkField).filter(Boolean);
}

// Once a field has an error, clear it as soon as the answer is fixed
document.addEventListener('input', (event) => {
  const field = event.target.closest('[data-error]');
  if (field && $('.field__error', field)) checkField(field);
});

/* Simple form with an error summary: <form data-validate> */
$$('form[data-validate]').forEach((form) => {
  form.noValidate = true;
  const summary = $('[data-error-summary]', form);
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const errors = validate(form);
    summary.hidden = !errors.length;
    if (!errors.length) {
      form.reset();
      toast('Borang lengkap. Ini contoh, tiada apa yang dihantar.');
      return;
    }
    $('ul', summary).replaceChildren(...errors.map(({ control, message }) => {
      const item = document.createElement('li');
      const link = document.createElement('a');
      link.href = '#' + control.id;
      link.textContent = message;
      link.addEventListener('click', (e) => { e.preventDefault(); control.focus(); });
      item.append(link);
      return item;
    }));
    summary.focus();
  });
});

/* Counsellor search and filter --------------------------------------- */

$$('[data-filter]').forEach((scope) => {
  const search = $('[data-filter-search]', scope);
  const chips = $$('[data-filter-tag]', scope);
  const items = $$('[data-tags]', scope);
  const count = $('[data-filter-count]', scope);
  const empty = $('[data-filter-empty]', scope);

  const apply = () => {
    const text = search.value.trim().toLowerCase();
    const tag = chips.find((chip) => chip.getAttribute('aria-pressed') === 'true')?.dataset.filterTag;
    let shown = 0;
    items.forEach((item) => {
      const match = (!text || item.textContent.toLowerCase().includes(text))
        && (!tag || item.dataset.tags.split(' ').includes(tag));
      item.hidden = !match;
      if (match) shown += 1;
    });
    count.textContent = `${shown} kaunselor`;
    empty.hidden = shown > 0;
  };

  search.addEventListener('input', apply);
  chips.forEach((chip) => chip.addEventListener('click', () => {
    const on = chip.getAttribute('aria-pressed') === 'true';
    chips.forEach((item) => item.setAttribute('aria-pressed', 'false'));
    chip.setAttribute('aria-pressed', String(!on));
    apply();
  }));
  $('[data-filter-reset]', scope).addEventListener('click', () => {
    search.value = '';
    chips.forEach((item) => item.setAttribute('aria-pressed', 'false'));
    apply();
    search.focus();
  });
  apply();
});

/* Multi-step form: <form data-stepper> with [data-step] children -------- */
/* The last step can show answers in [data-review="fieldName"].
   Listen for the "stepper:done" event to send the answers to a server. */

$$('form[data-stepper]').forEach((form) => {
  const steps = $$('[data-step]', form);
  const progress = $$('.progress li', form);
  let current = 0;
  form.noValidate = true;

  const show = (index, focus = true) => {
    current = index;
    const data = new FormData(form);
    $$('[data-review]', form).forEach((cell) => {
      cell.textContent = data.getAll(cell.dataset.review).join(', ') || 'Tiada';
    });
    steps.forEach((step, i) => { step.hidden = i !== index; });
    progress.forEach((item, i) => {
      item.dataset.state = i < index ? 'done' : '';
      if (i === index) item.setAttribute('aria-current', 'step');
      else item.removeAttribute('aria-current');
    });
    if (focus) $('[tabindex="-1"]', steps[index]).focus();
  };

  form.addEventListener('click', (event) => {
    const edit = event.target.closest('[data-edit]');
    if (edit) show(Number(edit.dataset.edit));
    else if (event.target.closest('[data-back]')) show(current - 1);
  });

  // Next and Send are both submit buttons, so Enter works on every step
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const errors = validate(steps[current]);
    if (errors.length) { errors[0].control.focus(); return; }
    if (current < steps.length - 1) { show(current + 1); return; }
    form.dispatchEvent(new CustomEvent('stepper:done', { detail: new FormData(form) }));
    toast(form.dataset.stepper || 'Selesai');
    form.reset();
    form.dispatchEvent(new Event('change'));
    show(0);
  });
  show(0, false);
});

/* Show something only for one answer: data-show-when="field=value" ---- */

$$('[data-show-when]').forEach((element) => {
  const [name, value] = element.dataset.showWhen.split('=');
  const form = element.closest('form');
  const update = () => { element.hidden = new FormData(form).get(name) !== value; };
  form.addEventListener('change', update);
  update();
});

/* Small helpers ------------------------------------------------------ */

// Show or hide a password: data-toggle-password="inputId"
$$('[data-toggle-password]').forEach((button) => button.addEventListener('click', () => {
  const input = document.getElementById(button.dataset.togglePassword);
  const show = input.type === 'password';
  input.type = show ? 'text' : 'password';
  button.setAttribute('aria-pressed', String(show));
}));

// Slider value: <output data-range="inputId">
$$('[data-range]').forEach((output) => {
  const input = document.getElementById(output.dataset.range);
  const update = () => { output.textContent = input.value; };
  input.addEventListener('input', update);
  update();
});

// Chosen file name: <span data-file="inputId">
$$('[data-file]').forEach((label) => {
  const input = document.getElementById(label.dataset.file);
  const original = label.textContent;
  input.addEventListener('change', () => { label.textContent = input.files[0]?.name || original; });
});

// Ready-made answers: data-fill="inputId" copies the button text into the field
$$('[data-fill]').forEach((button) => button.addEventListener('click', () => {
  const input = document.getElementById(button.dataset.fill);
  input.value = button.textContent.trim();
  input.focus();
}));

// Breathing exercise: in for 4 seconds, out for 6, five times
$$('[data-breathe]').forEach((box) => {
  const label = $('[data-breathe-label]', box);
  const button = $('button', box);
  const idle = [label.textContent, button.textContent];
  let timer;

  const stop = (message = idle[0]) => {
    clearTimeout(timer);
    box.dataset.phase = '';
    label.textContent = message;
    button.textContent = idle[1];
  };
  const breathe = (phase, round) => {
    if (round === 5) { stop('Bagus. Dah siap.'); return; }
    box.dataset.phase = phase;
    label.textContent = phase === 'in' ? 'Tarik nafas' : 'Hembus';
    timer = setTimeout(
      () => (phase === 'in' ? breathe('out', round) : breathe('in', round + 1)),
      phase === 'in' ? 4000 : 6000,
    );
  };
  button.addEventListener('click', () => {
    if (box.dataset.phase) { stop(); return; }
    button.textContent = 'Berhenti';
    breathe('in', 0);
  });
});
