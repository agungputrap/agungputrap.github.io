const root = document.documentElement;
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

const term = document.getElementById('term');
const out = document.getElementById('term-out');
const form = document.getElementById('term-form');
const input = document.getElementById('term-input');

const MAX_LINES = 100;
const THEMES = ['#6ea8fe', '#7ee787', '#f0b429', '#c58fff'];
const THEME_KEY = 'ap.accent';

const SECTIONS = ['portfolio', 'experience', 'skills', 'education', 'contact'];
const GOTO = ['portfolio', 'experience', 'skills', 'education'];

const TEXT = {
  whoami: [
    ['Agung Putra Pasaribu', 'key'],
    ['Full Stack Developer & Solution Architect', ''],
    ['10+ years building scalable systems in Java, Go, and PHP.', ''],
    ['Currently at the Ministry of Communication and Digital Affairs,', ''],
    ['and building MooTrack for Indonesian dairy producers.', '']
  ],
  portfolio: [
    ['featured portfolio', 'key'],
    ['', ''],
    ['MooTrack — dairy herd management platform (SaaS, agritech)', ''],
    ['  https://mootrack.live', 'dim'],
    ['SEATrax — blockchain trade finance on Lisk L2 (Next.js, Solidity)', ''],
    ['  https://seatrax.netlify.app', 'dim'],
    ['Digitalisasi SIP — ERP inventory and approval workflows (Java)', ''],
    ['  https://sip-pt.id', 'dim']
  ],
  experience: [
    ['experience', 'key'],
    ['', ''],
    ['Feb 2019 – Present  IT Functional Officer', ''],
    ['  Ministry of Communication and Digital Affairs, Republic of Indonesia', 'dim'],
    ['2022 – 2024         Back End Developer (part-time)', ''],
    ['  Core Initiative Studio', 'dim'],
    ['2016 – 2019         Full Stack Developer', ''],
    ['  Pusat Ilmu Komputer Universitas Indonesia', 'dim'],
    ['2015 – 2016         Full Stack Developer', ''],
    ['  Direktorat Sistem dan Teknologi Informasi, UI', 'dim']
  ],
  skills: [
    ['skills & technologies', 'key'],
    ['Java, Go, PHP, React, Vue, MySQL, PostgreSQL, Redis, Docker', '']
  ],
  education: [
    ['education', 'key'],
    ['Universitas Indonesia — Bachelor of Computer Science', '']
  ],
  contact: [
    ['contact', 'key'],
    ['email     agung.putra.pasaribu@gmail.com', ''],
    ['github    https://github.com/agungputrap', ''],
    ['linkedin  https://linkedin.com/in/agungpp', '']
  ],
  help: [
    ['available commands', 'key'],
    ['', ''],
    ['help              list these commands', ''],
    ['whoami            who I am, in one breath', ''],
    ['ls                the sections of this page', ''],
    ['cat <topic>       read a section  (portfolio, experience,', ''],
    ['                  skills, education, contact)', ''],
    ['projects          alias for "cat portfolio"', ''],
    ['stack             the tech I work in', ''],
    ['goto <section>    jump to a section on this page', ''],
    ['theme             cycle the accent colour', ''],
    ['date              current date and time', ''],
    ['clear             clear the screen', ''],
    ['', ''],
    ['Tab completes a command. Up/Down recall history.', 'dim']
  ]
};

const history = [];
let historyIndex = 0;
let draft = '';

function line(text, tone) {
  const p = document.createElement('p');
  p.className = 'term__line' + (tone ? ` term__line--${tone}` : '');
  p.textContent = text;
  return p;
}

function nearBottom() {
  return out.scrollHeight - out.scrollTop - out.clientHeight < 48;
}

function append(nodes, keepScroll) {
  const stick = keepScroll ?? nearBottom();
  nodes.forEach((node) => out.appendChild(node));
  while (out.children.length > MAX_LINES) out.removeChild(out.firstChild);
  if (stick) out.scrollTop = out.scrollHeight;
}

function print(text, tone) {
  append([line(text, tone)]);
}

function printBlock(rows) {
  append(rows.map(([text, tone]) => line(text, tone)));
}

function echo(command) {
  append([line(`${'agung@portfolio:~$'} ${command}`, 'dim')]);
}

function clear() {
  out.replaceChildren();
}

function goto(section) {
  const target = document.getElementById(section);
  if (!target) {
    print(`goto: no such section: ${section}`, 'err');
    return;
  }
  target.scrollIntoView({
    behavior: reducedMotion.matches ? 'auto' : 'smooth',
    block: 'start'
  });
  const heading = target.matches('h2') ? target : target.querySelector('h2');
  if (heading) {
    heading.setAttribute('tabindex', '-1');
    heading.focus({ preventScroll: true });
  }
  print(`→ ${section}`, 'ok');
}

function readTheme() {
  try {
    return localStorage.getItem(THEME_KEY);
  } catch {
    return null;
  }
}

function applyTheme(color) {
  root.style.setProperty('--accent', color);
}

function cycleTheme() {
  const current = readTheme() || THEMES[0];
  const next = THEMES[(THEMES.indexOf(current) + 1) % THEMES.length];
  try {
    localStorage.setItem(THEME_KEY, next);
  } catch {
    /* preference not persisted */
  }
  applyTheme(next);
  print(`accent → ${next}`, 'ok');
}

function run(raw) {
  const command = raw.trim();
  if (!command) return;

  echo(command);

  const [name, ...args] = command.split(/\s+/);
  const arg = (args[0] || '').toLowerCase();

  switch (name.toLowerCase()) {
    case 'help':
      printBlock(TEXT.help);
      break;

    case 'whoami':
      printBlock(TEXT.whoami);
      break;

    case 'ls':
      print(SECTIONS.join('   '));
      break;

    case 'cat':
      if (!arg) {
        print('usage: cat <topic>', 'warn');
        print(`topics: ${SECTIONS.join(', ')}`, 'dim');
        break;
      }
      if (TEXT[arg]) printBlock(TEXT[arg]);
      else print(`cat: no such topic: ${arg}`, 'err');
      break;

    case 'projects':
      printBlock(TEXT.portfolio);
      break;

    case 'stack':
      printBlock(TEXT.skills);
      break;

    case 'contact':
      printBlock(TEXT.contact);
      break;

    case 'goto':
      if (!arg) {
        print('usage: goto <section>', 'warn');
        print(`sections: ${GOTO.join(', ')}`, 'dim');
        break;
      }
      if (!GOTO.includes(arg)) {
        print(`goto: no such section: ${arg}`, 'err');
        print(`sections: ${GOTO.join(', ')}`, 'dim');
        break;
      }
      goto(arg);
      break;

    case 'theme':
      cycleTheme();
      break;

    case 'date':
      print(new Date().toLocaleString());
      break;

    case 'clear':
      clear();
      break;

    default:
      print(`command not found: ${name}`, 'err');
      print('try: help', 'dim');
  }
}

/* --------------------------------------------------------------------------
   Completion
   -------------------------------------------------------------------------- */

const COMMANDS = [
  'help', 'whoami', 'ls', 'cat', 'projects', 'stack',
  'contact', 'goto', 'theme', 'date', 'clear'
];

function completions(value) {
  const parts = value.split(/\s+/);
  const head = parts[0].toLowerCase();

  if (parts.length <= 1) {
    return COMMANDS.filter((c) => c.startsWith(head));
  }

  if (head === 'cat' || head === 'goto') {
    const pool = head === 'cat' ? SECTIONS : GOTO;
    const fragment = (parts[1] || '').toLowerCase();
    return pool.filter((s) => s.startsWith(fragment)).map((s) => `${head} ${s}`);
  }

  return [];
}

function complete() {
  const matches = completions(input.value);
  if (!matches.length) return;

  if (matches.length === 1) {
    input.value = matches[0].includes(' ') ? matches[0] : `${matches[0]} `;
    return;
  }

  let shared = matches[0];
  matches.forEach((m) => {
    let i = 0;
    while (i < shared.length && m[i] === shared[i]) i += 1;
    shared = shared.slice(0, i);
  });

  if (shared.length > input.value.length) {
    input.value = shared;
    return;
  }

  echo(input.value);
  print(matches.join('   '), 'dim');
}

/* --------------------------------------------------------------------------
   Events
   -------------------------------------------------------------------------- */

if (term && out && form && input) {
  applyTheme(readTheme() || THEMES[0]);

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const value = input.value;
    if (value.trim()) {
      history.push(value.trim());
      historyIndex = history.length;
      draft = '';
    }
    run(value);
    input.value = '';
  });

  input.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowUp') {
      if (!history.length) return;
      event.preventDefault();
      if (historyIndex === history.length) draft = input.value;
      historyIndex = Math.max(0, historyIndex - 1);
      input.value = history[historyIndex];
      return;
    }

    if (event.key === 'ArrowDown') {
      if (!historyIndex) return;
      event.preventDefault();
      historyIndex = Math.min(history.length, historyIndex + 1);
      input.value = historyIndex === history.length ? draft : history[historyIndex];
      return;
    }

    if (event.key === 'Tab') {
      event.preventDefault();
      complete();
      return;
    }

    if (event.key === 'Escape') {
      input.blur();
      return;
    }

    if (event.key.toLowerCase() === 'l' && (event.ctrlKey || event.metaKey)) {
      event.preventDefault();
      clear();
    }
  });

  term.addEventListener('click', (event) => {
    if (event.target.closest('a')) return;
    if (window.getSelection()?.toString()) return;
    input.focus();
  });

  // Live clock in the title bar.
  const title = document.getElementById('term-title');
  if (title) {
    const base = title.textContent;
    const tick = () => {
      const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      title.textContent = `${base} · ${time}`;
    };
    tick();
    const timer = setInterval(tick, 60000);
    window.addEventListener('pagehide', () => clearInterval(timer), { once: true });
  }

  /* Boot sequence: type two lines, then reveal the prompt. */
  const boot = [
    'initialising portfolio…',
    'Type "help" to see what this terminal can do.'
  ];

  const revealPrompt = () => {
    form.hidden = false;
    input.setAttribute('aria-label', 'Terminal input. Type help for commands.');
  };

  clear();

  if (reducedMotion.matches) {
    boot.forEach((text) => print(text, 'dim'));
    revealPrompt();
  } else {
    form.hidden = true;
    let index = 0;

    const typeLine = () => {
      if (index >= boot.length) {
        revealPrompt();
        return;
      }
      const text = boot[index];
      index += 1;
      const node = line('', 'dim');
      append([node]);

      let char = 0;
      const step = () => {
        char += 1;
        node.textContent = text.slice(0, char);
        out.scrollTop = out.scrollHeight;
        if (char < text.length) {
          setTimeout(step, 1000 / 22);
        } else {
          setTimeout(typeLine, 120);
        }
      };
      step();
    };

    typeLine();
  }
}
