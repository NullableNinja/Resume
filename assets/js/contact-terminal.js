/* ============================================================
   CONTACT-TERMINAL.JS — Paper-Fu Digital Résumé Terminal (v7.4)
   ------------------------------------------------------------
   • Adds “ctf” command: random hint for hidden flag challenges
   • Hints drawn from 20-flag pool (CTF-style cryptic clues)
   • Preserves all v7.3 improvements and mechanics
   ============================================================ */
document.addEventListener("DOMContentLoaded", () => {

  /* ----------------------------------------------------------
     [1] DOM + SETUP
     ---------------------------------------------------------- */
  const win        = document.getElementById("contact-terminal-window");
  const header     = win.querySelector(".terminal-header");
  const launcher   = document.getElementById("contact-launcher");
  const terminal   = document.getElementById("contact-terminal");
  const promptLine = document.querySelector(".prompt-line");
  const inputCur   = document.getElementById("contact-input");
  const outLine    = document.getElementById("cli-output");
  const form       = document.getElementById("contact-form");
  const copyBtn    = document.getElementById("copyCardBtn");
  const openFormBtn= document.getElementById("openFormBtn");

  const PROMPT = `<span class="prompt">root@nulldomain:~#</span>`;
  let flagPoints = parseInt(localStorage.getItem("pf_flag_points") || "0", 10);

  /* ----------------------------------------------------------
     [2] UTILITIES — Typewriter, Panel, Pause, Echo, Append
     ---------------------------------------------------------- */
  const pause = ms => new Promise(r => setTimeout(r, ms));

  function typeLine(text, speed = 15) {
    return new Promise(resolve => {
      const pre = document.createElement("pre");
      pre.style.margin = "0";
      pre.style.padding = "0";
      pre.style.textIndent = "0";
      pre.style.whiteSpace = "pre";
      terminal.insertBefore(pre, promptLine);
      let i = 0;
      const tick = () => {
        pre.innerHTML = text.slice(0, i++);
        if (i <= text.length) setTimeout(tick, speed);
        else resolve();
      };
      tick();
    });
  }

  async function typePanel(html){
    const div = document.createElement("div");
    div.innerHTML = html;
    const card = div.querySelector(".terminal-card");
    if(card){ 
      card.style.margin = "0.75rem 0"; 
      card.style.marginLeft = "0"; 
    }
    terminal.insertBefore(div, promptLine);
    div.style.opacity = "0";
    requestAnimationFrame(() => {
      div.style.transition = "opacity .35s ease";
      div.style.opacity = "1";
    });
    await pause(200);
  }

  const echo = (t) => {
    outLine.textContent = t;
    outLine.style.opacity = "1";
    setTimeout(() => outLine.style.opacity = "0.75", 700);
  };

  function append(html){
    const pre = document.createElement("pre");
    pre.innerHTML = html;
    terminal.insertBefore(pre, promptLine);
    terminal.scrollTop = terminal.scrollHeight;
  }

  /* ----------------------------------------------------------
     [3] BOOT SEQUENCE
     ---------------------------------------------------------- */
  async function bootSequence() {
    const bannerLines = [
"  _   _      _ _         __        __         _     _ ",
" | | | | ___| | | ___    \\ \\      / /__  _ __| | __| |",
" | |_| |/ _ \\ | |/ _ \\    \\ \\ /\\ / / _ \\| '__| |/ _` |",
" |  _  |  __/ | | (_) |    \\ V  V / (_) | |  | | (_| |",
" |_| |_|\\___|_|_|\\___( )    \\_/\\_/ \\___/|_|  |_|\\__,_|",
"                    |/                                ",
"",
"  Welcome to the Digital Résumé Terminal Interface.",
"  Establishing secure uplink to Thomas E. Bryant III...",
"  Security Automation Engineer  |  Paper-Fu Systems",
"  Type 'help' to begin.",
""
    ];
    for (const line of bannerLines) { await typeLine(line, 10); }
    await pause(150);
    await typeLine(`${PROMPT} Initializing secure session...`, 15);
    await pause(120);
    await typeLine(`Connection: <span class="encrypted">ENCRYPTED</span>`, 15);
    header.querySelector("div:last-child").innerHTML = "root@nulldomain:~  [ENCRYPTED]";
    await pause(120);

    terminal.querySelectorAll("pre:not(.prompt-line)").forEach(n=>n.remove());
    await typeLine(`${PROMPT} ./contact --all`, 15);
    await pause(120);

    const cardHTML = `
      <div class="terminal-card">
        <div class="card-row"><span class="card-label">📧 Email</span>
          <span class="card-value"><a href="mailto:ThomasEBryantIII@gmail.com">ThomasEBryantIII@gmail.com</a></span></div>
        <div class="card-row"><span class="card-label">📱 Phone</span>
          <span class="card-value"><a href="tel:16083859043">+1&nbsp;(608)&nbsp;385-9043</a></span></div>
        <div class="card-row"><span class="card-label">🌐 Links</span>
          <span class="card-value">
            <a href="https://github.com/NullableNinja" target="_blank" rel="noopener">GitHub</a> ·
            <a href="https://linkedin.com/in/thomasebryantiii" target="_blank" rel="noopener">LinkedIn</a>
          </span></div>
        <div class="card-actions">
          <button class="btn-small" id="bootCopy">Copy Card</button>
          <button class="btn-small" id="bootContact">Contact Me</button>
        </div>
      </div>`;
    await typePanel(cardHTML);
    document.getElementById("bootCopy").onclick = copyContact;
    document.getElementById("bootContact").onclick = openModalForm;
  }

  /* ----------------------------------------------------------
     [4] FLAG SYSTEM
     ---------------------------------------------------------- */
  function awardFlag(points, msg){
    flagPoints += points;
    localStorage.setItem("pf_flag_points", String(flagPoints));
    showCoin(points);
    showFlagModal(points, msg);
  }
  function showFlagModal(points, msg){
    const modal=document.createElement("div");
    modal.className="terminal-flag-modal";
    modal.innerHTML=`
      <div class="flag-inner">
        <h3>🏁 FLAG FOUND!</h3>
        <p class="flag-points">+${points} points</p>
        <p>${msg}</p>
        <p>Total flags score: <strong>${flagPoints}</strong></p>
        <button class="btn-small" id="closeFlag">OK</button>
      </div>`;
    document.body.appendChild(modal);
    modal.querySelector("#closeFlag").onclick=()=>modal.remove();
  }
  function showCoin(points){
    const coin=document.createElement("div");
    coin.className="coin-float";
    coin.textContent=`+${points}`;
    document.body.appendChild(coin);
    setTimeout(()=>coin.remove(),1200);
  }

  /* ----------------------------------------------------------
     [5] CTF HINT SYSTEM
     ---------------------------------------------------------- */
  function showHint(){
    const hints = [
      "Readable documents sometimes hide valuable intel...",
      "Maybe explore what's inside your projects directory.",
      "Some secrets are buried between the lines of CERTs.",
      "Encoded letters often conceal personal introductions.",
      "Integrity is key—verify your skills before deploying.",
      "Probe the local network... there may be open services.",
      "Old recommendations tend to hide in dusty PDFs.",
      "Commits reveal history—sometimes the latest one matters most.",
      "Great achievements are often compressed tightly.",
      "Parsing skill data might reveal your strongest traits.",
      "Growth requires transformation... try rewriting weaknesses.",
      "Authenticity requires validation—check the signature.",
      "Ports lead to discoveries. Try connecting politely.",
      "You can always test connectivity to a hiring endpoint.",
      "Automation begins with the right build command.",
      "Execute your prep before stepping into the interview.",
      "Mission statements often start at line one.",
      "Even password crackers keep example hashes around...",
      "Data structures reveal patterns. JSON may hold APIs.",
      "Automation hides in plain sight across your experience folder."
    ];
    const hint = hints[Math.floor(Math.random() * hints.length)];
    append(`<span style="color:#ffcc66;">hint:</span> ${hint}`);
  }

  /* ----------------------------------------------------------
     [6] COMMAND HANDLER
     ---------------------------------------------------------- */
  document.addEventListener("keydown", e => {
    if (win.style.display === "none") return;
    if (e.key === "Enter") {
      e.preventDefault();
      const cmd = inputCur.textContent.replace("█", "").trim();
      if (!cmd) return;
      const pre = document.createElement("pre");
      pre.innerHTML = `${PROMPT} ${cmd}`;
      terminal.insertBefore(pre, promptLine);
      handleCommand(cmd);
      inputCur.textContent = "█";
    } else if (e.key.length === 1) {
      inputCur.textContent = inputCur.textContent.replace("█", "") + e.key + "█";
    } else if (e.key === "Backspace") {
      e.preventDefault();
      const s = inputCur.textContent.replace("█", "");
      inputCur.textContent = (s.length ? s.slice(0, -1) : "") + "█";
    }
  });

  function handleCommand(cmdRaw){
    const cmd=cmdRaw;
    const low=cmdRaw.toLowerCase();

    if(low==="help")return showHelp();
    if(low==="clear"){terminal.querySelectorAll("pre:not(.prompt-line)").forEach(n=>n.remove());echo("Cleared output.");return;}
    if(low==="flags"){return append(`${PROMPT} Flags collected: ${flagPoints}`);}
    if(low==="whoami"){return append(`admin (root)`);}
    if(low==="motd"){return append(`Automate • Defend • Create — welcome to the Paper-Fu terminal`);}
    if(low==="ctf"){return showHint();}

    // Flags (unchanged)
    if(cmd==="cat resume.md"){return awardFlag(10,"Readable résumé detected. Nice grep-fu.");}
    if(cmd==="ls projects/"){return awardFlag(7,"Portfolio enumeration complete. Repos identified.");}
    if(cmd==="strings resume.pdf | grep CERT"){return awardFlag(9,"Certifications extracted from the PDF. OSINT level up.");}
    if(cmd==="base64 -d coverletter.b64"){return awardFlag(8,"Cover letter decoded. Clarity achieved.");}
    if(cmd==="sha256sum skills.txt"){return awardFlag(6,"Integrity of skills verified. Hash matches.");}
    if(cmd==="nmap -sV career.local"){return awardFlag(11,"Services mapped: opportunities discovered on open ports.");}
    if(cmd==="find . -iname recommendation*.pdf"){return awardFlag(7,"References located. Credibility confirmed.");}
    if(cmd==="git log --oneline --max-count=1"){return awardFlag(5,"Latest commit found. Continuous improvement culture.");}
    if(cmd==="tar -xzf achievements.tar.gz"){return awardFlag(10,"Achievements unpacked. Impact extracted.");}
    if(cmd==="awk -F, /Python|C#/ skills.csv"){return awardFlag(6,"Key languages parsed from skill matrix.");}
    if(cmd==="sed -n 's/weakness/area for growth/p' feedback.txt"){return awardFlag(8,"Growth mindset patch applied successfully.");}
    if(cmd==="gpg --verify resume.sig resume.pdf"){return awardFlag(12,"Signature valid. Authentic résumé verified.");}
    if(cmd==="nc -vz portfolio.local 80"){return awardFlag(5,"TCP handshake successful. Portfolio reachable.");}
    if(cmd==="curl -sI https://hire.me/Thomas"){return awardFlag(9,"HTTP 200 OK. Hiring endpoint responsive.");}
    if(cmd==="make build-career"){return awardFlag(10,"Career pipeline compiled with zero errors.");}
    if(cmd==="chmod +x interview_prep.sh && ./interview_prep.sh"){return awardFlag(7,"Execution successful. Preparation executed.");}
    if(cmd==="head -n 1 mission.txt"){return awardFlag(4,"Mission statement surfaced. Direction set.");}
    if(cmd==="hashcat --example-hashes"){return awardFlag(6,"Security toolkit recognized. Defensive familiarity noted.");}
    if(cmd==="jq '.apis[]' api-portfolio.json"){return awardFlag(8,"API projects parsed. Architecture understood.");}
    if(cmd==="grep -R \"automation\" ./experience/"){return awardFlag(9,"Automation expertise discovered across engagements.");}

    if(cmd)append(`Command not found: ${cmd}`);
  }

  function showHelp(){
    const modal=document.createElement("div");
    modal.className="terminal-help-modal";
    modal.innerHTML=`
      <div class="help-inner">
        <h3>Available Commands</h3>
        <ul>
          <li><strong>help</strong> — Show this menu</li>
          <li><strong>flags</strong> — Show total flags collected</li>
          <li><strong>ctf</strong> — Get a random challenge hint</li>
          <li><strong>clear</strong> — Clear terminal output</li>
          <li><strong>whoami</strong> — Identity</li>
          <li><strong>motd</strong> — Message of the day</li>
        </ul>
        <button class="btn-small" id="closeHelp">OK</button>
      </div>`;
    document.body.appendChild(modal);
    modal.querySelector("#closeHelp").onclick=()=>modal.remove();
  }

  /* ----------------------------------------------------------
     [7] MODAL CONTACT FORM
     ---------------------------------------------------------- */
  function openModalForm(){
    let modal=document.getElementById("contactModal");
    if(!modal){
      modal=document.createElement("div");
      modal.id="contactModal";
      modal.className="modal-overlay";
      modal.innerHTML=`
        <div class="modal-box">
          <div class="modal-header">
            <span>📨  Contact Thomas</span>
            <button class="modal-close">×</button>
          </div>
          <form id="modalForm" class="cli-form" novalidate>
            <label class="cli-field"><span class="cli-label">Your Name</span>
              <input id="mf-name" type="text" placeholder="John Smith" required></label>
            <label class="cli-field"><span class="cli-label">Your Email</span>
              <input id="mf-email" type="email" placeholder="john@example.com" required></label>
            <label class="cli-field"><span class="cli-label">Subject</span>
              <input id="mf-sub" type="text" placeholder="Hello" required></label>
            <label class="cli-field"><span class="cli-label">Message</span>
              <textarea id="mf-msg" rows="5" placeholder="Write your message…" required></textarea></label>
            <div class="cli-actions">
              <button type="submit" class="btn-small">Send (mailto)</button>
              <button type="button" class="btn-small" id="mf-clear">Clear</button>
            </div>
          </form>
        </div>`;
      document.body.appendChild(modal);
      modal.querySelector(".modal-close").onclick=()=>modal.remove();
      modal.querySelector("#mf-clear").onclick=()=>modal.querySelector("form").reset();
      modal.querySelector("form").onsubmit=e=>{
        e.preventDefault();
        const n=modal.querySelector("#mf-name").value.trim(),
              m=modal.querySelector("#mf-email").value.trim(),
              s=modal.querySelector("#mf-sub").value.trim(),
              t=modal.querySelector("#mf-msg").value.trim();
        if(!n||!m||!s||!t)return echo("Validation: complete all fields.");
        window.location.href=`mailto:ThomasEBryantIII@gmail.com?subject=${encodeURIComponent(s)}&body=${encodeURIComponent(`From: ${n} <${m}>\n\n${t}\n\n— Sent from the Paper-Fu terminal`)}`;
        modal.remove();
      };
    }
  }

  /* ----------------------------------------------------------
     [8] COPY CARD + FIX PROMPT INDENT + DRAG/WINDOW CONTROLS
     ---------------------------------------------------------- */
  async function copyContact(){
    const txt=`Thomas E. Bryant III
Security Automation Engineer
Email: ThomasEBryantIII@gmail.com
Phone: +1 (608) 385-9043
GitHub: https://github.com/NullableNinja
LinkedIn: https://linkedin.com/in/thomasebryantiii`;
    await navigator.clipboard.writeText(txt);
    echo("✔ Contact card copied to clipboard.");
  }
  copyBtn?.addEventListener("click", copyContact);
  openFormBtn?.addEventListener("click", openModalForm);

  if(promptLine.firstChild?.textContent)
    promptLine.firstChild.textContent = promptLine.firstChild.textContent.trimStart();

  launcher.addEventListener("click", async () => {
    launcher.classList.remove("show");
    win.style.display = "block";
    promptLine.style.display = "none";
    await bootSequence();
    promptLine.style.display = "block";
    terminal.scrollTop = terminal.scrollHeight;
  });

  const showLauncher = () => { win.style.display = "none"; launcher.classList.add("show"); };
  header.querySelector(".close").onclick = showLauncher;
  header.querySelector(".minimize").onclick = () => {
    win.classList.add("minimizing");
    setTimeout(() => { win.classList.remove("minimizing"); showLauncher(); }, 350);
  };
  header.querySelector(".maximize").onclick = () => {
    if (win.dataset.max === "1") {
      Object.assign(win.style, { width:"", height:"", left:"8%", top:"15%" }); delete win.dataset.max;
    } else {
      Object.assign(win.style, { width:"96vw", height:"86vh", left:"2%", top:"6%" }); win.dataset.max = "1";
    }
  };

  let dragging = false, offX = 0, offY = 0;
  header.addEventListener("mousedown", e => { dragging = true; offX = win.offsetLeft - e.clientX; offY = win.offsetTop - e.clientY; });
  document.addEventListener("mouseup", () => dragging = false);
  document.addEventListener("mousemove", e => {
    if (!dragging) return;
    e.preventDefault();
    win.style.left = `${e.clientX + offX}px`;
    win.style.top  = `${e.clientY + offY}px`;
  });
});
