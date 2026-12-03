// Terminal interactif du portfolio, façon Terminal macOS.
// Sécurité : toute la sortie est construite avec textContent, rien de ce que tape
// le visiteur n'est interprété comme du HTML.
{
  const term = document.querySelector('.term');
  const body = document.getElementById('term-body');
  const out = document.getElementById('term-out');
  const input = document.getElementById('term-in');
  const typed = document.getElementById('term-typed');
  const title = document.getElementById('term-title');
  if (term && body && out && input && typed) {
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const USER = 'hugo', HOST = 'portfolio';
    let cwd = '~';
    const history = [];
    let hIdx = 0, busy = false, cancel = false, theme = 'clair';
    const started = Date.now();

    /* ================= Affichage ================= */
    // Morceau : 'texte' | ['classe', 'texte'] | ['a', 'texte', 'url']
    const line = (...parts) => {
      const d = document.createElement('div');
      for (const p of parts) {
        if (typeof p === 'string') { d.appendChild(document.createTextNode(p)); continue; }
        if (p[0] === 'a') {
          const a = document.createElement('a');
          a.textContent = p[1]; a.href = p[2];
          if (/^https?:/.test(p[2])) { a.target = '_blank'; a.rel = 'noopener noreferrer'; }
          d.appendChild(a); continue;
        }
        const s = document.createElement('span'); s.className = p[0]; s.textContent = p[1]; d.appendChild(s);
      }
      out.appendChild(d);
      body.scrollTop = body.scrollHeight;
      return d;
    };
    const blank = () => line('');
    const promptParts = () => [['c-user', `${USER}@${HOST}`], ['c-dim', ':'], ['c-path', cwd], ['c-dim', '$ ']];
    const echo = cmd => line(...promptParts(), ['c-cmd', cmd]);
    const wait = ms => new Promise(r => setTimeout(r, reduce ? 0 : ms));
    const rows = (pairs, w = 14, cls = 'c-key') => pairs.forEach(([k, v]) => line([cls, k.padEnd(w)], v));
    const setPrompt = () => {
      const p = document.getElementById('term-prompt');
      p.textContent = '';
      for (const [c, t] of promptParts()) { const s = document.createElement('span'); s.className = c; s.textContent = t; p.appendChild(s); }
    };
    const bar = (pct, w = 24) => '█'.repeat(Math.round(pct / 100 * w)) + '░'.repeat(w - Math.round(pct / 100 * w));

    /* ================= Système de fichiers fictif ================= */
    const FILES = {
      'a-propos.txt': ['Hugo Diniz, étudiant en 3e année de BUT Réseaux & Télécommunications,', 'parcours Cybersécurité, à l’IUT de Blagnac.', 'Réserviste depuis 2025, photographe sportif, pilote de drone FPV.'],
      'stage.txt': ['Recherche : stage de 3e année', 'Période   : 15 mars → 11 juin 2027', 'Domaines  : réseaux, cybersécurité, télécoms'],
      'valeurs.txt': ['Engagement', 'Service', 'Cohésion', 'Rigueur'],
      'certifs.txt': ['ISO/IEC 27001:2022 Lead Auditor', 'Ethical Hacker (Cisco)', 'Blue Team Junior Analyst', 'Stormshield CSNA', 'Télépilote drone A1 / A3 (DGAC)'],
      'contact.txt': ['e-mail   : hugo.diniz.iut@gmail.com', 'linkedin : linkedin.com/in/hugo-d-12b931320'],
    };
    const DIRS = { parcours: 'parcours.html', competences: 'competences.html', projets: 'projets.html', exterieur: 'exterieur.html', bilan: 'bilan.html' };
    const PDF = 'cv.pdf';

    /* ================= Commandes ================= */
    const C = {};
    const def = (name, group, desc, f, opts = {}) => { C[name] = { group, desc, f, ...opts }; };

    // --- Aide
    def('help', 'aide', 'Liste des commandes', () => {
      const groups = {};
      for (const [k, v] of Object.entries(C)) if (!v.hidden) (groups[v.group] ||= []).push(k);
      const names = { aide: 'Aide', profil: 'Profil', fichiers: 'Fichiers et navigation', reseau: 'Réseau', systeme: 'Système', fun: 'Quartier libre' };
      for (const g of Object.keys(names)) {
        if (!groups[g]) continue;
        line(['c-head', names[g]]);
        groups[g].forEach(k => line(['c-key', '  ' + k.padEnd(13)], ['c-dim', C[k].desc]));
      }
      line(['c-dim', 'Astuces : Tab complète · ↑ ↓ historique · Ctrl+C interrompt · Ctrl+L efface · man <commande>']);
    });
    def('man', 'aide', 'Manuel d’une commande', arg => {
      if (!arg) return line(['c-err', 'Quelle page de manuel voulez-vous ? Exemple : man ping']);
      const c = C[arg];
      if (!c) return line(['c-err', `Aucune entrée de manuel pour ${arg}`]);
      line(['c-head', `${arg.toUpperCase()}(1)`], ['c-dim', '                Manuel du portfolio']);
      line(['c-key', 'NOM'], `  ${arg} — ${c.desc}`);
      if (c.usage) line(['c-key', 'USAGE'], `  ${c.usage}`);
    });

    // --- Profil
    def('whoami', 'profil', 'Qui suis-je ?', () => {
      line(['c-strong', 'Hugo Diniz']);
      line('Étudiant en 3e année de BUT Réseaux & Télécommunications, parcours ', ['c-blue', 'Cybersécurité'], '.');
      line(['c-dim', 'IUT de Blagnac · réserviste depuis 2025 · photographe sportif']);
    });
    def('formation', 'profil', 'Mon parcours scolaire', () => {
      rows([['2024 → 2027', 'BUT R&T Cybersécurité, IUT de Blagnac (3e année en cours)'], ['2024', 'Bac STI2D, mention Bien, lycée Saint-Exupéry (Blagnac)']], 14, 'c-num');
    });
    def('experience', 'profil', 'Mes expériences', () => {
      rows([['2026', 'Stage DevOps, section cyberprotection, BA 118'], ['2026', 'Préparation militaire supérieure Maistrance, Marine nationale'], ['2025 →', 'Sous-officier de réserve, Armée de Terre'], ['2024 →', 'Photographe sportif']], 9, 'c-num');
      line(['c-dim', 'Détail : '], ['a', 'parcours.html', 'parcours.html']);
    });
    def('competences', 'profil', 'Mes domaines techniques', () => {
      rows([['réseaux', 'Windows Server, Active Directory, VLAN, DHCP, DNS, ACL Cisco'], ['sécurité', 'FortiGate, Cisco ASA, Stormshield, Metasploit, pentest'], ['supervision', 'Centreon, Zabbix, SNMP, Splunk, Wazuh'], ['devops', 'JFrog, Nexus, CI/CD, vSphere / ESXi'], ['dev', 'C, Python, Bash, SQL'], ['télécoms', 'Wi-Fi, 4G / 5G, LoRaWAN, GNU Radio, IoT']]);
      line(['c-dim', 'Référentiel BUT et auto-évaluation : '], ['a', 'competences.html', 'competences.html']);
    });
    def('skills', 'profil', 'Mon auto-évaluation par compétence', () => {
      [['Administrer', 7], ['Connecter', 6], ['Programmer', 7], ['Sécuriser', 8], ['Surveiller', 8]].forEach(([n, s]) =>
        line(['c-key', n.padEnd(13)], ['c-ok', bar(s * 10, 20)], ['c-num', ` ${s}/10`]));
    });
    def('projets', 'profil', 'Mes projets', () => {
      rows([['ba118/', 'Gestion d’artefacts pour un réseau cloisonné (stage)'], ['lab/', 'Lab JFrog personnel sur environnement virtualisé'], ['drone/', 'Drone FPV, télépilote A1 / A3'], ['photo/', 'Photographie sportive']], 10, 'c-dir');
      line(['c-dim', 'Détail : '], ['a', 'projets.html', 'projets.html'], ['c-dim', ' · '], ['a', 'exterieur.html', 'exterieur.html']);
    });
    def('certifs', 'profil', 'Mes certifications', () => FILES['certifs.txt'].forEach(c => line(['c-ok', '  ✔ '], c)));
    def('langues', 'profil', 'Les langues que je parle', () => {
      [['français', 100, 'natif'], ['anglais', 75, 'professionnel'], ['italien', 25, 'débutant']].forEach(([l, p, t]) => line(['c-key', l.padEnd(10)], ['c-blue', bar(p, 16)], ['c-dim', ' ' + t]));
    });
    def('valeurs', 'profil', 'Ce qui me guide', () => line(['c-strong', 'Engagement'], ['c-dim', ' · '], ['c-strong', 'Service'], ['c-dim', ' · '], ['c-strong', 'Cohésion'], ['c-dim', ' · '], ['c-strong', 'Rigueur']));
    def('stage', 'profil', 'Ce que je recherche', () => { line(['c-strong', 'Stage de 3e année']); rows([['période', '15 mars → 11 juin 2027'], ['domaines', 'réseaux, cybersécurité, télécoms']], 10); });
    def('contact', 'profil', 'Me joindre', () => {
      line(['c-key', 'e-mail    '], ['a', 'hugo.diniz.iut@gmail.com', 'mailto:hugo.diniz.iut@gmail.com']);
      line(['c-key', 'linkedin  '], ['a', 'linkedin.com/in/hugo-d-12b931320', 'https://www.linkedin.com/in/hugo-d-12b931320/']);
    });
    def('cv', 'profil', 'Ouvrir mon CV (PDF)', () => {
      line(['c-dim', 'Ouverture de cv.pdf…']);
      const a = document.createElement('a'); a.href = 'docs/CV_DINIZ_Hugo.pdf'; a.target = '_blank'; a.rel = 'noopener'; a.click();
    });

    // --- Fichiers et navigation
    def('ls', 'fichiers', 'Lister les fichiers', arg => {
      if (cwd !== '~') return line(['c-dim', 'index.html']);
      if (arg === '-l' || arg === '-la') {
        line(['c-dim', `total ${Object.keys(DIRS).length + Object.keys(FILES).length + 1}`]);
        Object.keys(DIRS).forEach(d => line(['c-dim', 'drwxr-xr-x  hugo  staff  '], ['c-num', '  128 '], ['c-dir', d + '/']));
        Object.entries(FILES).forEach(([f, c]) => line(['c-dim', '-rw-r--r--  hugo  staff  '], ['c-num', String(c.join('\n').length).padStart(5) + ' '], f));
        line(['c-dim', '-r--r--r--  hugo  staff  '], ['c-num', ' 134K '], ['c-file', PDF]);
        return;
      }
      line(...Object.keys(DIRS).flatMap(d => [['c-dir', d + '/'], '  ']), ...Object.keys(FILES).flatMap(f => [f, '  ']), ['c-file', PDF]);
    }, { usage: 'ls [-l]' });
    def('cd', 'fichiers', 'Changer de page', arg => {
      const p = (arg || '').replace(/\/$/, '').toLowerCase();
      if (!p || p === '~') { cwd = '~'; return; }
      if (p === '..') { cwd = '~'; return; }
      if (!DIRS[p]) return line(['c-err', `cd: ${arg}: Aucun fichier ou dossier de ce type`]);
      line(['c-dim', `Navigation vers ${p}/…`]);
      setTimeout(() => { location.href = DIRS[p]; }, reduce ? 0 : 450);
    }, { usage: 'cd <dossier> (ex. cd projets)' });
    def('cat', 'fichiers', 'Afficher un fichier', arg => {
      if (!arg) return line(['c-err', 'usage : cat <fichier>   (essayez : cat stage.txt)']);
      if (arg === PDF) return line(['c-err', 'cat: cv.pdf: fichier binaire. Utilisez la commande cv.']);
      if (DIRS[arg.replace(/\/$/, '')]) return line(['c-err', `cat: ${arg}: est un dossier`]);
      const f = FILES[arg];
      if (!f) return line(['c-err', `cat: ${arg}: Aucun fichier ou dossier de ce type`]);
      f.forEach(l => line(l));
    }, { usage: 'cat <fichier>' });
    def('pwd', 'fichiers', 'Dossier courant', () => line(cwd === '~' ? '/home/hugo' : cwd));
    def('tree', 'fichiers', 'Arborescence du site', () => {
      line(['c-dir', '.']);
      const all = [...Object.keys(DIRS).map(d => ['c-dir', d + '/']), ...Object.keys(FILES).map(f => ['', f]), ['c-file', PDF]];
      all.forEach(([c, n], i) => line(['c-dim', i === all.length - 1 ? '└── ' : '├── '], [c || 'c-txt', n]));
      line(['c-dim', `${Object.keys(DIRS).length} dossiers, ${Object.keys(FILES).length + 1} fichiers`]);
    });
    def('open', 'fichiers', 'Ouvrir une page ou un lien', arg => {
      const p = (arg || '').toLowerCase();
      if (DIRS[p]) return C.cd.f(p);
      if (p === 'cv' || p === PDF) return C.cv.f();
      if (p === 'linkedin') { line(['c-dim', 'Ouverture de LinkedIn…']); const a = document.createElement('a'); a.href = 'https://www.linkedin.com/in/hugo-d-12b931320/'; a.target = '_blank'; a.rel = 'noopener noreferrer'; a.click(); return; }
      line(['c-err', 'usage : open <projets|parcours|competences|bilan|exterieur|cv|linkedin>']);
    }, { usage: 'open <page|cv|linkedin>' });

    // --- Réseau
    def('ping', 'reseau', 'Suis-je disponible ?', async arg => {
      const host = arg || 'hugo.stage';
      line(`PING ${host} (2027) : 56 octets de données`);
      for (let i = 1; i <= 4 && !cancel; i++) {
        await wait(500); if (cancel) break;
        line(['c-dim', '64 octets de hugo : '], `icmp_seq=${i} `, ['c-ok', 'disponible'], ' du 15/03 au 11/06/2027 ', ['c-num', `temps=${(Math.random() * 8 + 4).toFixed(1)} ms`]);
      }
      if (cancel) return;
      await wait(250); line(['c-ok', '--- 4 paquets transmis, 4 reçus, 0 % de perte. Prêt pour un stage. ---']);
    }, { usage: 'ping [hôte]' });
    def('traceroute', 'reseau', 'Le chemin jusqu’ici', async () => {
      line('traceroute vers stage-2027, 30 sauts max');
      const hops = [['lycee-saint-exupery', 'Bac STI2D, mention Bien'], ['iut-blagnac', 'BUT R&T Cybersécurité'], ['reserve', 'Sous-officier de réserve'], ['ba118', 'Stage cyberprotection'], ['maistrance', 'Préparation militaire Marine'], ['stage-2027', 'destination : 15/03 → 11/06/2027']];
      for (let i = 0; i < hops.length && !cancel; i++) {
        await wait(380); if (cancel) break;
        line(['c-num', String(i + 1).padStart(2) + '  '], [i === hops.length - 1 ? 'c-ok' : 'c-blue', hops[i][0].padEnd(22)], ['c-dim', hops[i][1]]);
      }
    });
    def('nmap', 'reseau', 'Scanner mes compétences', async () => {
      line('Starting Nmap sur hugo.portfolio');
      await wait(400);
      line(['c-head', 'PORT      ÉTAT    SERVICE']);
      const ports = [['22/tcp', 'ssh — Linux, Bash'], ['53/udp', 'dns — Active Directory, DHCP'], ['161/udp', 'snmp — Centreon, Zabbix'], ['443/tcp', 'https — Stormshield, FortiGate'], ['514/udp', 'syslog — Splunk, Wazuh'], ['8081/tcp', 'artefacts — JFrog, Nexus']];
      for (const [p, s] of ports) { if (cancel) return; await wait(160); line(['c-num', p.padEnd(10)], ['c-ok', 'ouvert  '], s); }
      line(['c-dim', 'Nmap terminé : 1 hôte motivé, 6 ports ouverts.']);
    });
    def('ifconfig', 'reseau', 'Interfaces réseau', () => {
      line(['c-strong', 'lo0'], ': flags=<UP,LOOPBACK> mtu 16384');
      line(['c-dim', '        inet 127.0.0.1  —  toujours chez soi']);
      line(['c-strong', 'en0'], ': flags=<UP,BROADCAST,RUNNING> mtu 1500');
      line(['c-dim', '        inet 10.31.20.27  netmask 255.255.255.0  '], ['c-blue', 'statut : recherche de stage']);
    });
    def('ssh', 'reseau', 'Se connecter à un hôte', arg => {
      if (!arg) return line(['c-err', 'usage : ssh utilisateur@hôte']);
      line(`ssh: connexion à ${arg} port 22 : `, ['c-err', 'connexion refusée']);
      line(['c-dim', 'Astuce : écrivez-moi plutôt avec la commande contact.']);
    }, { usage: 'ssh utilisateur@hôte' });
    def('curl', 'reseau', 'Récupérer une ressource', arg => {
      if (!arg) return line(['c-err', 'usage : curl <stage|linkedin>']);
      if (/linkedin/i.test(arg)) return C.open.f('linkedin');
      if (/stage/i.test(arg)) { line(['c-num', 'HTTP/2 200']); line(['c-dim', 'content-type: application/json']); line('{ "candidat": "Hugo Diniz", "dispo": "2027-03-15/2027-06-11", "statut": "motivé" }'); return; }
      line(['c-err', `curl: (6) Impossible de résoudre l’hôte : ${arg}`]);
    }, { usage: 'curl <stage|linkedin>' });

    // --- Système
    def('neofetch', 'systeme', 'Infos système, version Hugo', () => {
      const art = ['     .-----.     ', '   .´ .---. `.   ', '  /  / .-. \\  \\  ', ' |  |  ( )  |  | ', '  \\  \\ `-´ /  /  ', '   `. `---´ .´   ', '     `-----´     '];
      const cls = ['c-blue', 'c-blue', 'c-txt', 'c-err', 'c-txt', 'c-blue', 'c-blue'];
      const info = [['', 'hugo@portfolio'], ['', '──────────────'], ['os', 'BUT R&T 3.0 (Cybersécurité)'], ['host', 'IUT de Blagnac'], ['shell', 'bash, Python, C'], ['packages', '5 certifications'], ['uptime', fmtUptime()], ['mode', 'recherche de stage 2027']];
      for (let i = 0; i < info.length; i++) {
        const [k, v] = info[i];
        line([cls[i] || 'c-txt', (art[i] || ' '.repeat(17)) + '  '], k ? ['c-key', k.padEnd(10)] : '', i === 0 ? ['c-user', v] : v);
      }
      line(' '.repeat(19), ['sw sw1', '   '], ['sw sw2', '   '], ['sw sw3', '   '], ['sw sw4', '   '], ['sw sw5', '   '], ['sw sw6', '   ']);
    });
    function fmtUptime() { const s = Math.floor((Date.now() - started) / 1000); return `${Math.floor(s / 60)} min ${s % 60} s sur ce site`; }
    def('uname', 'systeme', 'Infos du noyau', arg => line(arg === '-a' ? 'Portfolio hugo 3.0.0-BUT-RT #2027 SMP Cybersécurité x86_64 Blagnac' : 'Portfolio'), { usage: 'uname [-a]' });
    def('top', 'systeme', 'Processus en cours', () => {
      line(['c-head', '  PID  PROCESSUS                 CPU']);
      [['101', 'but-rt-3e-annee', 55], ['202', 'recherche-stage-2027', 25], ['303', 'reserve-operationnelle', 10], ['404', 'photo-sportive', 6], ['505', 'drone-fpv', 4]].forEach(([p, n, c]) =>
        line(['c-num', p.padStart(5) + '  '], n.padEnd(25), ['c-ok', bar(c, 10)], ['c-num', ` ${c} %`]));
    });
    def('uptime', 'systeme', 'Temps passé sur le site', () => line(fmtUptime()));
    def('date', 'systeme', 'Date et heure', () => line(new Date().toLocaleString('fr-FR', { dateStyle: 'full', timeStyle: 'medium' })));
    def('history', 'systeme', 'Commandes déjà tapées', () => {
      if (!history.length) return line(['c-dim', 'Historique vide.']);
      history.forEach((h, i) => line(['c-num', String(i + 1).padStart(4) + '  '], h));
    });
    def('env', 'systeme', 'Variables d’environnement', () => rows([['USER', 'hugo'], ['HOME', '/home/hugo'], ['SHELL', '/bin/bash'], ['FORMATION', 'BUT_RT_CYBER'], ['STAGE', '2027-03-15..2027-06-11']], 11));
    def('echo', 'systeme', 'Répéter un texte', arg => {
      const v = (arg || '').replace(/\$(\w+)/g, (_, k) => ({ USER: 'hugo', HOME: '/home/hugo', SHELL: '/bin/bash', STAGE: '2027-03-15..2027-06-11' }[k] ?? ''));
      line(v);
    }, { usage: 'echo <texte>  ($USER, $STAGE…)' });
    def('theme', 'systeme', 'Changer le thème du terminal', arg => {
      const t = (arg || '').toLowerCase();
      if (!['clair', 'sombre', 'cocarde'].includes(t)) return line(['c-err', 'usage : theme <clair|sombre|cocarde>'], ['c-dim', `  (actuel : ${theme})`]);
      term.classList.remove('t-clair', 't-sombre', 't-cocarde'); term.classList.add('t-' + t); theme = t;
      line(['c-ok', `Thème « ${t} » appliqué.`]);
    }, { usage: 'theme <clair|sombre|cocarde>' });
    def('clear', 'systeme', 'Effacer l’écran', () => { out.textContent = ''; });
    def('exit', 'systeme', 'Fermer le terminal', () => closeTerm());

    // --- Quartier libre (thème militaire et aéronautique)
    const NATO = { a: 'Alpha', b: 'Bravo', c: 'Charlie', d: 'Delta', e: 'Echo', f: 'Foxtrot', g: 'Golf', h: 'Hotel', i: 'India', j: 'Juliett', k: 'Kilo', l: 'Lima', m: 'Mike', n: 'November', o: 'Oscar', p: 'Papa', q: 'Quebec', r: 'Romeo', s: 'Sierra', t: 'Tango', u: 'Uniform', v: 'Victor', w: 'Whiskey', x: 'X-ray', y: 'Yankee', z: 'Zulu', 0: 'Zéro', 1: 'Un', 2: 'Deux', 3: 'Trois', 4: 'Quatre', 5: 'Cinq', 6: 'Six', 7: 'Sept', 8: 'Huit', 9: 'Neuf' };
    const plain = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
    def('alphabet', 'fun', 'Épeler en alphabet OTAN', arg => {
      const t = plain(arg || 'hugo');
      const words = [...t].map(ch => ch === ' ' ? '/' : NATO[ch]).filter(Boolean);
      if (!words.length) return line(['c-err', 'usage : alphabet <mot>']);
      line(...words.flatMap((w, i) => [[w === '/' ? 'c-dim' : 'c-key', w], i < words.length - 1 ? ' ' : '']));
    }, { usage: 'alphabet <mot>' });
    const MORSE = { a: '.-', b: '-...', c: '-.-.', d: '-..', e: '.', f: '..-.', g: '--.', h: '....', i: '..', j: '.---', k: '-.-', l: '.-..', m: '--', n: '-.', o: '---', p: '.--.', q: '--.-', r: '.-.', s: '...', t: '-', u: '..-', v: '...-', w: '.--', x: '-..-', y: '-.--', z: '--..', 0: '-----', 1: '.----', 2: '..---', 3: '...--', 4: '....-', 5: '.....', 6: '-....', 7: '--...', 8: '---..', 9: '----.' };
    def('morse', 'fun', 'Coder un message en morse', async arg => {
      const t = plain(arg || 'sos');
      const code = [...t].map(ch => ch === ' ' ? '/' : MORSE[ch]).filter(Boolean);
      if (!code.length) return line(['c-err', 'usage : morse <texte>']);
      const d = line(['c-ok', '']);
      for (const c of code) { if (cancel) return; d.lastChild.textContent += c + ' '; await wait(110); }
      line(['c-dim', `${t.toUpperCase()} · ${code.length} caractères transmis`]);
    }, { usage: 'morse <texte>' });
    def('zulu', 'fun', 'Heure Zulu (UTC) et groupe date-heure', () => {
      const n = new Date(), p2 = v => String(v).padStart(2, '0');
      const mois = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'][n.getUTCMonth()];
      line(['c-key', 'Heure Zulu   '], ['c-num', `${p2(n.getUTCHours())}:${p2(n.getUTCMinutes())}:${p2(n.getUTCSeconds())}Z`]);
      line(['c-key', 'Heure locale '], n.toLocaleTimeString('fr-FR'));
      line(['c-key', 'DTG          '], ['c-strong', `${p2(n.getUTCDate())}${p2(n.getUTCHours())}${p2(n.getUTCMinutes())}Z${mois}${String(n.getUTCFullYear()).slice(2)}`]);
    });
    def('metar', 'fun', 'Météo aéronautique de Toulouse-Blagnac', () => {
      const n = new Date(), p2 = v => String(v).padStart(2, '0');
      line(['c-dim', 'METAR fictif, à ne pas utiliser pour voler :']);
      line(['c-strong', `LFBO ${p2(n.getUTCDate())}${p2(n.getUTCHours())}00Z 29008KT CAVOK 14/05 Q1021 NOSIG`]);
      rows([['vent', '290° à 8 nœuds'], ['visibilité', 'CAVOK, plafond et visibilité OK'], ['température', '14 °C, point de rosée 5 °C'], ['QNH', '1021 hPa'], ['tendance', 'pas de changement : conditions idéales pour un stage']], 13);
    });
    def('squawk', 'fun', 'Code transpondeur', arg => {
      const codes = { 7000: ['c-ok', 'Vol à vue, rien à signaler.'], 7500: ['c-err', 'Intervention illicite à bord. Ici, seul le café a été détourné.'], 7600: ['c-num', 'Panne radio. Contact rétabli par e-mail : tape contact.'], 7700: ['c-err', 'Urgence ! Le recruteur n’a pas encore lu le CV : tape cv.'], 2027: ['c-blue', 'Code personnel : disponible en stage du 15/03 au 11/06/2027.'] };
      const c = codes[arg];
      if (!c) return line(['c-err', 'usage : squawk <7000|7500|7600|7700|2027>']);
      line(['c-key', `squawk ${arg} : `], c);
    }, { usage: 'squawk <7000|7500|7600|7700|2027>' });
    def('briefing', 'fun', 'Ordre d’opération du stage', () => {
      const p = [['1. Situation', 'Étudiant en 3e année de BUT R&T Cybersécurité, IUT de Blagnac.'], ['2. Mission', 'Trouver un stage en réseaux, cybersécurité ou télécoms.'], ['3. Exécution', 'Du 15 mars au 11 juin 2027.'], ['4. Soutien', '5 certifications, 12 semaines en unité, une expérience de réserviste.'], ['5. Commandement et transmissions', 'E-mail et LinkedIn : tape contact.']];
      line(['c-head', 'ORDRE D’OPÉRATION · STAGE 2027']);
      p.forEach(([k, v]) => { line(['c-key', k]); line('   ' + v); });
    });
    def('radio', 'fun', 'Essai radio', async () => {
      const msgs = [['c-blue', 'Recruteur'], 'Hugo, ici Recruteur, essai radio, comment me recevez-vous ? Parlez.', ['c-user', 'Hugo'], 'Recruteur, ici Hugo, je vous reçois 5 sur 5. Disponible pour un stage en 2027. Parlez.', ['c-blue', 'Recruteur'], 'Ici Recruteur, bien reçu. Terminé.'];
      for (let i = 0; i < msgs.length && !cancel; i += 2) { await wait(550); line(msgs[i], ['c-dim', ' › '], msgs[i + 1]); }
    });
    def('decollage', 'fun', 'Autorisation de décollage', async () => {
      line(['c-blue', 'Tour'], ['c-dim', ' › '], 'Hugo, piste 32 droite, vent 290° 8 nœuds, autorisé au décollage.');
      await wait(500); if (cancel) return;
      line(['c-user', 'Hugo'], ['c-dim', ' › '], 'Autorisé au décollage piste 32 droite, Hugo.');
      const W = 44, d = line(['c-dim', '']);
      for (let x = 0; x <= W && !cancel; x += 2) {
        const alt = x > W * 0.55 ? Math.round((x - W * 0.55) / 3) : 0;
        d.lastChild.textContent = '═'.repeat(x) + '✈' + ' '.repeat(Math.max(0, W - x)) + (alt ? `  ↑ ${alt * 500} ft` : '');
        await wait(55);
      }
      if (!cancel) line(['c-ok', 'En montée vers le stage 2027. Bon vol.']);
    });
    def('sudo', 'fun', 'Super-utilisateur', () => line(['c-err', 'hugo n’est pas dans le fichier sudoers. Cet incident sera signalé.']), { hidden: true });
    def('rm', 'fun', 'Supprimer', () => line(['c-err', 'rm: opération refusée : ce portfolio est en lecture seule. Bien essayé.']), { hidden: true });
    def('vim', 'fun', 'Éditeur', () => line(['c-dim', 'Ouverture de vim… Pour en sortir : :q! (ou fermez simplement l’onglet, personne ne juge).']), { hidden: true });
    def('coffee', 'fun', 'Pause café', () => line('☕ ', ['c-dim', 'Pause café bien méritée. Retour au travail dans 5 minutes.']), { hidden: true });

    const names = () => Object.keys(C);

    /* ================= Exécution ================= */
    const run = async raw => {
      const cmd = raw.trim();
      echo(cmd);
      if (!cmd) return;
      history.push(cmd); hIdx = history.length;
      const sp = cmd.indexOf(' ');
      const name = (sp < 0 ? cmd : cmd.slice(0, sp)).toLowerCase();
      const arg = sp < 0 ? '' : cmd.slice(sp + 1).trim();
      if (name === 'sudo' && arg) { line(['c-err', `[sudo] mot de passe pour hugo : `]); line(['c-err', 'Désolé, essayez sans sudo.']); blank(); return; }
      const c = C[name];
      if (!c) {
        const near = names().filter(n => !C[n].hidden && (n.startsWith(name.slice(0, 2)) || name.startsWith(n.slice(0, 3))));
        line(['c-err', `bash: ${name}: commande introuvable`]);
        if (near.length) line(['c-dim', 'Vouliez-vous dire : '], ['c-key', near.slice(0, 3).join(', ')], ['c-dim', ' ?']);
        else line(['c-dim', 'Tape help pour la liste des commandes.']);
        blank(); return;
      }
      busy = true; cancel = false; term.classList.add('busy');
      try { await c.f(arg); } finally { busy = false; term.classList.remove('busy'); }
      if (name !== 'clear') blank();
      setPrompt(); refreshTyped();
      body.scrollTop = body.scrollHeight;
    };

    /* ================= Saisie (curseur bloc façon macOS) ================= */
    const refreshTyped = () => { typed.textContent = input.value; };
    input.addEventListener('input', refreshTyped);

    let tabCycle = null;
    input.addEventListener('keydown', e => {
      if (e.key === 'c' && e.ctrlKey) { e.preventDefault(); if (busy) { cancel = true; line(['c-err', '^C']); } else { echo(input.value + '^C'); input.value = ''; refreshTyped(); } return; }
      if (e.key === 'l' && e.ctrlKey) { e.preventDefault(); out.textContent = ''; return; }
      if (busy) { e.preventDefault(); return; }
      if (e.key !== 'Tab') tabCycle = null;
      if (e.key === 'Enter') { e.preventDefault(); const v = input.value; input.value = ''; refreshTyped(); run(v); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); if (hIdx > 0) { input.value = history[--hIdx]; refreshTyped(); } }
      else if (e.key === 'ArrowDown') { e.preventDefault(); hIdx = Math.min(history.length, hIdx + 1); input.value = history[hIdx] || ''; refreshTyped(); }
      else if (e.key === 'ArrowLeft' || e.key === 'Home') e.preventDefault(); // curseur toujours en fin de ligne
      else if (e.key === 'Tab') {
        e.preventDefault();
        const v = input.value, sp = v.indexOf(' ');
        let pool, prefix, base;
        if (sp < 0) { pool = names().filter(n => !C[n].hidden); prefix = v.toLowerCase(); base = ''; }
        else {
          const cmd = v.slice(0, sp).toLowerCase(); base = v.slice(0, sp + 1); prefix = v.slice(sp + 1).toLowerCase();
          pool = cmd === 'cd' || cmd === 'open' ? Object.keys(DIRS) : cmd === 'cat' ? Object.keys(FILES) : cmd === 'man' ? names() : cmd === 'theme' ? ['clair', 'sombre', 'cocarde'] : [];
        }
        if (!tabCycle) tabCycle = { list: pool.filter(n => n.startsWith(prefix)), i: -1, base };
        const m = tabCycle.list;
        if (!m.length) return;
        if (m.length === 1) { input.value = base + m[0] + (sp < 0 ? '' : ''); refreshTyped(); tabCycle = null; return; }
        tabCycle.i = (tabCycle.i + 1) % m.length;
        if (tabCycle.i === 0) line(['c-dim', m.join('   ')]);
        input.value = base + m[tabCycle.i]; refreshTyped();
      }
    });
    input.addEventListener('focus', () => term.classList.add('focus'));
    input.addEventListener('blur', () => term.classList.remove('focus'));
    body.addEventListener('click', () => { if (!getSelection().toString()) input.focus({ preventScroll: true }); });


    /* ================= Boutons de fenêtre ================= */
    const reopen = document.getElementById('term-reopen');
    function closeTerm() { term.classList.add('closed'); if (reopen) reopen.hidden = false; }
    document.getElementById('tl-close')?.addEventListener('click', closeTerm);
    document.getElementById('tl-min')?.addEventListener('click', () => term.classList.toggle('mini'));
    const toggleMax = () => { term.classList.toggle('max'); document.body.classList.toggle('term-max', term.classList.contains('max')); updateTitle(); };
    document.getElementById('tl-max')?.addEventListener('click', toggleMax);
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && term.classList.contains('max')) toggleMax(); });
    reopen?.addEventListener('click', () => { term.classList.remove('closed', 'mini'); reopen.hidden = true; out.textContent = ''; boot(); });

    /* ================= Titre « 80×24 » dynamique ================= */
    const probe = document.createElement('span');
    probe.textContent = 'M'.repeat(10); probe.style.cssText = 'position:absolute;visibility:hidden;white-space:pre';
    function updateTitle() {
      if (!title) return;
      body.appendChild(probe);
      const cw = probe.getBoundingClientRect().width / 10, lh = parseFloat(getComputedStyle(body).lineHeight) || 22;
      probe.remove();
      const cols = Math.max(20, Math.floor((body.clientWidth - 36) / cw)), rowsN = Math.max(5, Math.floor((body.clientHeight - 32) / lh));
      title.textContent = `hugo — -bash — ${cols}×${rowsN}`;
    }
    if ('ResizeObserver' in window) new ResizeObserver(updateTitle).observe(body); else updateTitle();

    /* ================= Démarrage ================= */
    let last = null;
    try { last = localStorage.getItem('term-last'); localStorage.setItem('term-last', new Date().toISOString()); } catch (e) { /* stockage indisponible */ }
    async function boot() {
      busy = true;
      const d = last ? new Date(last) : new Date();
      line(['c-dim', `Dernière connexion : ${d.toLocaleString('fr-FR', { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', second: '2-digit' })} sur console`]);
      await wait(350);
      line('Bienvenue sur le portfolio de ', ['c-strong', 'Hugo Diniz'], '. Tape ', ['c-key', 'help'], ' pour la liste des commandes.');
      blank();
      busy = false; setPrompt();
    }
    setPrompt();
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { io.disconnect(); boot(); } }, { threshold: 0.3 });
      io.observe(body);
    } else boot();
  }
}
