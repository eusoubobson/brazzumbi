/* Controle (DualSense, DualShock, Xbox) pela Gamepad API.
   Só usa o que os outros módulos já expõem; precisa vir depois de jogo.js. */
(() => {
  if (!navigator.getGamepads) return;
  const $ = (id) => document.getElementById(id),
    B = { X: 0, O: 1, Q: 2, T: 3, L1: 4, R1: 5, L2: 6, R2: 7, OPC: 9, CIMA: 12, BAIXO: 13, ESQ: 14, DIR: 15 },
    ZONA = 0.2,
    RATO = 9901;
  let antes = [],
    agora = [],
    usando = false,
    tocou = true,
    cur = null,
    apertado = false,
    movia = false,
    mirava = false,
    atirava = false,
    foco = null,
    telaAntes = null,
    repete = 0,
    dirAntes = "",
    ult = 0,
    idx = null;
  const ajudou = {};

  const css = document.createElement("style");
  css.textContent = `
    #ctlfoco{position:fixed;z-index:99;pointer-events:none;border:4px solid #ffd24a;box-shadow:0 0 0 3px #0d0a12,inset 0 0 0 2px #0d0a12;display:none}
    .controle #briga > :is(#bbase,#bbase2){display:none}
    .controle #briga > button::after{position:absolute;top:-9px;right:-5px;min-width:22px;height:22px;padding:0 3px;box-sizing:border-box;
      display:grid;place-items:center;font:700 13px/1 system-ui,sans-serif;color:#fff;background:#0d0a12;border-radius:11px;text-shadow:none}
    .controle #bpula::after{content:"✕"} .controle #bdash::after{content:"○"} .controle #bsoco::after{content:"□"}
    .controle #bhab::after{content:"△"} .controle #bfaca::after{content:"R1"} .controle #btiro::after{content:"R2"}`;
  css.textContent += `
    #inicio .modo{height:clamp(42px,calc(var(--lh) * .125),90px)}
    #inicio .modo b{font-size:clamp(21px,calc(var(--lh) * .062),42px)}
    #inicio .modo small{font-size:clamp(14px,calc(var(--lh) * .036),24px)}
    #inicio .modos{gap:calc(var(--lh) * .026)}
    #inicio{gap:calc(var(--lh) * .035)}
    .modo.verde{--m:#2f6b45;--m2:#7cc79a;--m3:#183d27}
    #telactl{justify-content:center;gap:calc(var(--lh) * .03);background:#14101a;z-index:2}
    #telactl[hidden]{display:none}
    #telactl.sem{gap:calc(var(--lh) * .04)}
    #ctlzumbi{display:none;height:calc(var(--lh) * .36);image-rendering:pixelated;animation:ctlbafo 1.6s steps(3) infinite alternate}
    #telactl.sem #ctlzumbi{display:block}
    @keyframes ctlbafo{from{transform:translateY(3px) rotate(-2deg)}to{transform:translateY(-3px) rotate(2deg)}}
    @media (prefers-reduced-motion:reduce){#ctlzumbi{animation:none}}
    #telactl.sem :is(#ctltab,#ctlportao,#ctlrua){display:none}
    #telactl.sem h2{font-size:calc(var(--lh) * .15);animation:ctlpisca 1.2s steps(2) infinite}
    @keyframes ctlpisca{50%{opacity:.55}}
    @media (prefers-reduced-motion:reduce){#telactl.sem h2{animation:none}}
    #telactl h2{margin:0;font-size:calc(var(--lh) * .1);line-height:1;color:#c6dc5e;text-shadow:0 3px 0 #0d0a12}
    #ctlst{margin:0;font-size:clamp(17px,calc(var(--lh) * .048),30px);line-height:1.1;color:#ffd24a}
    #ctlst.ok{color:#8fe03a}
    #ctltab{display:grid;grid-template-columns:auto auto auto;gap:calc(var(--lh) * .008) calc(var(--lw) * .035);text-align:left;
      font-size:clamp(14px,calc(var(--lh) * .042),27px);line-height:1.1;color:#fff3d8}
    #ctltab b{font-weight:400;color:#ffd24a}
    #telactl .bt{min-height:clamp(40px,calc(var(--lh) * .12),64px);padding:4px 18px 8px;font-size:clamp(19px,calc(var(--lh) * .055),30px)}
    #telactl .bt:disabled{opacity:.4}`;
  document.head.append(css);

  /* ---------- botão no menu principal e a tela dele ---------- */
  const botao = document.createElement("button");
  botao.className = "modo verde";
  botao.id = "jogarctl";
  botao.style.setProperty("--i", 2);
  botao.innerHTML =
    '<svg viewBox="0 0 16 16" aria-hidden="true"><path fill-rule="evenodd" d="M3 3h3v1h4V3h3v1h1v2h1v3h1v4h-3v-1h-1v-1h-1v-1H5v1H4v1H3v1H0V9h1V6h1V4h1zM4 5v1H3v1h1v1h1V7h1V6H5V5zM11 5v1h1V5zM10 7v1h1V7zM12 7v1h1V7z"/></svg><span><b>Jogar no controle</b></span>';
  $("ajustar").before(botao);
  $("ajustar").style.setProperty("--i", 3);
  const painel = document.createElement("div");
  painel.id = "telactl";
  painel.className = "tela";
  painel.hidden = true;
  painel.innerHTML =
    '<h2>Jogar no controle</h2><img id="ctlzumbi" alt="Controle zumbi" src="data:image/png;base64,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"><p id="ctlst"></p><div id="ctltab">' +
    [
      ["", "<b>Portão</b>", "<b>Rua</b>"],
      ["<b>Analógicos</b>", "mira", "esquerdo anda, direito atira"],
      ["<b>R2</b>", "ataca", "atira no mais perto"],
      ["<b>✕</b>", "ataca", "pula"],
      ["<b>□</b>", "habilidade", "faca, pegar, entrar"],
      ["<b>△</b>", "cachorro", "habilidade"],
      ["<b>○</b>", "chama reforço", "dash"],
      ["<b>L1 / R1</b>", "troca de arma", "dash / faca"],
      ["<b>L2</b>", "", "recarrega"],
    ]
      .flat()
      .map((t) => "<span>" + t + "</span>")
      .join("") +
    '</div><div class="bts"><button class="bt" id="ctlportao">Proteja o portão</button><button class="bt" id="ctlrua">Saia pra rua</button><button class="bt b" id="ctlvolta">Voltar</button></div>';
  $("ajustes").after(painel);
  const vai = (f) => () => {
    Som.liga();
    Som.toca("testa");
    painel.hidden = true;
    f && f();
  };
  botao.onclick = () => {
    Som.liga();
    Som.toca("testa");
    painel.hidden = false;
    situacao(!!pad());
  };
  $("ctlportao").onclick = vai(() => Jogo.portao());
  $("ctlrua").onclick = vai(() => Jogo.livre());
  $("ctlvolta").onclick = vai();
  let tinha = null;
  function situacao(tem) {
    if (painel.hidden || tem === tinha) return;
    tinha = tem;
    painel.classList.toggle("sem", !tem);
    painel.querySelector("h2").textContent = tem ? "Jogar no controle" : "Conecte o controle";
    $("ctlst").textContent = tem ? "Controle conectado!" : "Ligue no Bluetooth ou no cabo e aperte qualquer botão.";
    $("ctlst").classList.toggle("ok", tem);
    $("ctlportao").disabled = $("ctlrua").disabled = !tem;
  }

  const anel = document.createElement("div");
  anel.id = "ctlfoco";
  document.body.append(anel);

  const pad = () => {
      const L = [...navigator.getGamepads()].filter((g) => g && g.connected);
      return L.find((g) => g.index === idx) || L.find((g) => g.mapping == "standard") || L[0] || null;
    },
    foi = (b) => agora[b] && !antes[b],
    vara = (x = 0, y = 0) => {
      const d = Math.hypot(x, y);
      if (d < ZONA) return [0, 0];
      const k = Math.min(1, (d - ZONA) / (0.95 - ZONA)) / d;
      return [x * k, y * k];
    };

  /* ---------- vibração ---------- */
  const golpe = Vibra.golpe,
    caiu = Vibra.caiu,
    temVibra = Vibra.tem;
  let ultV = 0;
  const treme = (ms, f) => {
    const g = usando && pad(),
      a = g && g.vibrationActuator;
    if (!a || !a.playEffect) return false;
    if (Vibra.ligada && !document.hidden)
      a.playEffect("dual-rumble", { duration: ms, strongMagnitude: f, weakMagnitude: Math.min(1, f * 1.2) }).catch(() => {});
    return true;
  };
  Vibra.golpe = (d, seguido) => {
    const n = performance.now();
    if (n - ultV < 110) return;
    if (treme(Math.min(220, 40 + d * 5), Math.min(1, 0.2 + d / 25))) ultV = n;
    else golpe(d, seguido);
  };
  Vibra.caiu = () => treme(700, 1) || caiu();
  Object.defineProperty(Vibra, "tem", { get: () => temVibra || !!(usando && pad()?.vibrationActuator) });

  /* ---------- Proteja o portão: um cursor que anda com o analógico ---------- */
  function rato(tipo) {
    const M = Jogo.M,
      a = cur.x * M.u * M.esc,
      b = cur.y * M.u * M.esc;
    $("c").dispatchEvent(
      new PointerEvent(tipo, {
        pointerId: RATO,
        pointerType: "mouse",
        isPrimary: true,
        bubbles: true,
        cancelable: true,
        clientX: M.giro ? innerWidth - b : a,
        clientY: M.giro ? a : b,
      }),
    );
  }
  function troca(d) {
    const S = Objetos.slots,
      n = S.length;
    for (let k = 1; k < n; k++) {
      const i = (Objetos.sel + d * k + n * k) % n;
      if (S[i].k == "cafe" || (S[i].k == "revolver" && Objetos.trocando > 0)) continue;
      return Objetos.escolher(i);
    }
  }
  function portao(g, dt) {
    const M = Jogo.M;
    cur ||= { x: M.VW * 0.62, y: (M.Y0 + M.Y1) / 2 };
    if (tocou) {
      /* a tela estava no modo dedo: um clique que não chega a atirar volta para o cursor */
      rato("pointerdown");
      Interface.soltar();
      tocou = false;
      rato("pointermove");
    }
    const e = vara(g.axes[0], g.axes[1]),
      d = vara(g.axes[2], g.axes[3]),
      x = Math.abs(e[0]) + Math.abs(e[1]) > Math.abs(d[0]) + Math.abs(d[1]) ? e : d,
      f = Math.hypot(...x);
    if (f) {
      const v = 330 * f * (Ajustes.sens || 1) * (Combate.aponta(cur.x, cur.y).alvo ? 0.55 : 1) * dt;
      cur.x = Math.max(4, Math.min(M.VW - 5, cur.x + x[0] * v));
      cur.y = Math.max(M.Y0 - 46, Math.min(M.Y1, cur.y + x[1] * v));
      rato("pointermove");
    }
    const quer = agora[B.R2] || agora[B.X];
    if ((foi(B.R2) || foi(B.X)) && !apertado) {
      apertado = true;
      rato("pointerdown");
    } else if (!quer && apertado) {
      apertado = false;
      rato("pointerup");
    }
    foi(B.R1) && troca(1);
    foi(B.L1) && troca(-1);
    foi(B.DIR) && troca(1);
    foi(B.ESQ) && troca(-1);
    foi(B.Q) && Habilidade.usar();
    foi(B.T) && Cachorro.assoviar();
    foi(B.O) && Reforco.troca();
    if (foi(B.CIMA)) {
      const i = Objetos.slots.findIndex((s) => s.k == "cafe");
      i >= 0 && Objetos.escolher(i);
    }
  }

  /* ---------- Saia pra rua ---------- */
  function rua(g) {
    const rifle = RuaRifle.ligado(),
      J = Briga.joy,
      M = Briga.mira;
    let [x, y] = vara(g.axes[0], g.axes[1]);
    if (!x && !y) {
      x = (agora[B.DIR] ? 1 : 0) - (agora[B.ESQ] ? 1 : 0);
      y = (agora[B.BAIXO] ? 1 : 0) - (agora[B.CIMA] ? 1 : 0);
      const d = Math.hypot(x, y) || 1;
      x /= d;
      y /= d;
    }
    if (x || y || movia) {
      J.x = x;
      J.y = y;
    }
    movia = !!(x || y);
    if (rifle) {
      const [mx, my] = vara(g.axes[2], g.axes[3]),
        ha = !!(mx || my),
        fogo = agora[B.R2] && !ha;
      if (ha || mirava) {
        M.rato = 0;
        M.x = mx;
        M.y = my;
      }
      if (fogo || atirava) {
        M.rato = 0;
        M.fogo = fogo ? 1 : 0;
      }
      mirava = ha;
      atirava = fogo;
      foi(B.Q) && ($("bsoco").hidden ? Briga.faca() : Briga.bater());
      foi(B.R1) && Briga.faca();
      foi(B.L2) && Briga.atira();
    } else {
      (foi(B.Q) || foi(B.R1)) && Briga.bater();
      foi(B.R2) && Briga.atira();
    }
    foi(B.X) && Briga.pular();
    (foi(B.O) || foi(B.L1)) && Briga.dash();
    foi(B.T) && Briga.habilidade();
  }
  function largaRua() {
    if (movia) Briga.joy.x = Briga.joy.y = 0;
    if (mirava || atirava) Object.assign(Briga.mira, { x: 0, y: 0, fogo: 0 });
    movia = mirava = atirava = false;
  }

  /* ---------- menus ---------- */
  const caixa = (e) => {
    const r = e.getBoundingClientRect(),
      x = r.left + r.width / 2,
      y = r.top + r.height / 2;
    return Jogo.M.giro ? { x: y, y: innerWidth - x, w: r.height, h: r.width } : { x, y, w: r.width, h: r.height };
  };
  const vale = (e) => e && e.isConnected && !e.disabled && e.getClientRects().length > 0;
  function anda(dx, dy, L) {
    const a = caixa(foco);
    let m = null,
      melhor = 1e9;
    for (const e of L) {
      if (e == foco) continue;
      const b = caixa(e),
        X = b.x - a.x,
        Y = b.y - a.y,
        frente = X * dx + Y * dy,
        lado = Math.max(0, Math.abs(X * dy + Y * dx) - (dx ? (a.h + b.h) / 2 : (a.w + b.w) / 2) * 0.8);
      if (frente < (dx ? (a.w + b.w) / 2 : (a.h + b.h) / 2) * 0.5) continue;
      const nota = frente + lado * 3 + Math.abs(X * dy + Y * dx) * 0.3;
      nota < melhor && ((melhor = nota), (m = e));
    }
    if (m) {
      foco = m;
      m.scrollIntoView({ block: "nearest", inline: "nearest" });
      Som.toca("quica");
    }
  }
  function menu(g, n) {
    const tela = !painel.hidden ? painel : [...document.querySelectorAll(".tela")].find((t) => !t.hidden);
    if (!tela) return (anel.style.display = "none");
    const L = [...tela.querySelectorAll("button,.regua")].filter(vale);
    if (tela != telaAntes || !vale(foco) || !tela.contains(foco)) {
      telaAntes = tela;
      foco = tela.querySelector(".pers.sim") || L[0] || null;
    }
    if (!foco) return (anel.style.display = "none");
    const [x, y] = vara(g.axes[0], g.axes[1]);
    let dir = agora[B.CIMA] ? "c" : agora[B.BAIXO] ? "b" : agora[B.ESQ] ? "e" : agora[B.DIR] ? "d" : "";
    if (!dir && Math.max(Math.abs(x), Math.abs(y)) > 0.45) dir = Math.abs(x) > Math.abs(y) ? (x < 0 ? "e" : "d") : y < 0 ? "c" : "b";
    if (dir && (dir != dirAntes || n > repete)) {
      repete = n + (dir != dirAntes ? 380 : 130);
      const [dx, dy] = { c: [0, -1], b: [0, 1], e: [-1, 0], d: [1, 0] }[dir];
      if (dx && foco.classList.contains("regua"))
        foco.dispatchEvent(new KeyboardEvent("keydown", { key: dx > 0 ? "ArrowRight" : "ArrowLeft", bubbles: true, cancelable: true }));
      else anda(dx, dy, L);
    }
    dirAntes = dir;
    if (foi(B.X)) {
      /* carta ou personagem já escolhido: o segundo X confirma */
      const ok = foco.classList.contains("sim") && { loja: "proxima", quem: "comecar" }[tela.id];
      (ok && vale($(ok)) ? $(ok) : foco).click();
    } else if (tela.id == "ajustes" && foi(B.O)) $("ajvolta").click();
    else if (tela == painel && foi(B.O)) $("ctlvolta").click();
    else if (Jogo.estado == "pausa" && tela.id == "fim" && (foi(B.O) || foi(B.OPC))) $("fimb").firstElementChild?.click();
    if (!vale(foco)) return (anel.style.display = "none");
    const r = foco.getBoundingClientRect();
    Object.assign(anel.style, {
      display: "block",
      left: r.left - 7 + "px",
      top: r.top - 7 + "px",
      width: r.width + 6 + "px",
      height: r.height + 6 + "px",
    });
  }

  /* ---------- laço ---------- */
  function larga() {
    if (apertado) {
      apertado = false;
      Interface.soltar();
    }
    largaRua();
    anel.style.display = "none";
  }
  function desliga() {
    if (!usando) return;
    usando = false;
    document.documentElement.classList.remove("controle");
    larga();
  }
  addEventListener(
    "pointerdown",
    (e) => {
      if (e.pointerId == RATO) return;
      tocou = tocou || e.pointerType != "mouse";
      desliga();
    },
    true,
  );
  addEventListener("gamepaddisconnected", (e) => {
    if (usando && e.gamepad.index === idx) {
      desliga();
      idx = null;
      Jogo.pausar();
    }
  });
  const dica = Interface.dica;
  /* a dica de teclado e mouse vira a do controle */
  Interface.dica = (s, ms) => {
    const e = Jogo.estado;
    usando && (e == "briga" || e == "jogo") && /WASD|mouse|clique/i.test(s || "") ? dica(texto(e), 7000) : dica(s, ms);
  };
  function ajuda(e) {
    if (ajudou[e]) return;
    ajudou[e] = 1;
    dica(texto(e), 7000);
  }
  const texto = (e) =>
    e == "jogo"
      ? "Analógico mira, R2 ataca, L1/R1 troca de arma, □ habilidade, △ cachorro"
      : RuaRifle.ligado()
        ? "Esquerdo anda, direito mira e atira, R2 atira no mais perto, L2 recarrega"
        : "Analógico anda, □ bate, ✕ pula, ○ dash, △ habilidade";
  function laco(n) {
    requestAnimationFrame(laco);
    const dt = Math.min(0.05, (n - ult) / 1e3);
    ult = n;
    const g = pad();
    situacao(!!g);
    if (!g) return;
    antes = agora;
    agora = g.buttons.map((b) => b.pressed || b.value > 0.4);
    const mexeu = agora.some((b, i) => b && !antes[i]) || g.axes.slice(0, 4).some((a) => Math.abs(a) > 0.4);
    if (!usando) {
      if (!mexeu) return;
      usando = true;
      idx = g.index;
      document.documentElement.classList.add("controle");
      /* o primeiro aperto só acorda o controle, não clica em nada */
      if (Jogo.estado != "jogo" && Jogo.estado != "briga") return Som.liga();
    }
    if (agora.some((b, i) => b && !antes[i])) Som.liga();
    const e = Jogo.estado;
    if (e != "briga") largaRua();
    if (e != "jogo" && apertado) {
      apertado = false;
      Interface.soltar();
    }
    if (e == "jogo" || e == "briga") {
      anel.style.display = "none";
      telaAntes = null;
      if (foi(B.OPC)) return Jogo.pausar();
      e == "jogo" ? portao(g, dt) : rua(g);
      ajuda(e);
    } else if (e == "cena") {
      anel.style.display = "none";
      foi(B.X) && Cena.adianta();
    } else menu(g, n);
  }
  requestAnimationFrame(laco);
})();
