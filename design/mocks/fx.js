(function () {
  function layout() { return document.body.dataset.layout || "deck"; }
  const state = {
    screen: "today",
    water: 3,
    focus: 0.42,
    reminder: false,
    ritual: 0,
    todos: [
      { id: 1, title: "Cerrar factura de diciembre", meta: "11:30", done: false },
      { id: 2, title: "Revisar PR de pagos", meta: "10:00", done: false },
      { id: 3, title: "Enviar resumen semanal", meta: "17:00", done: true }
    ],
    habits: [
      { id: 1, title: "Estirar 10 min", streak: 12, done: true },
      { id: 2, title: "Leer 20 páginas", streak: 5, done: false },
      { id: 3, title: "Creatina", streak: 21, done: true },
      { id: 4, title: "Caminar", streak: 3, done: false }
    ],
    plan: [
      { time: "09:00", title: "Standup de producto", meta: "Outlook", done: true },
      { time: "10:00", title: "Revisión de diseño", meta: "Gmail", done: false },
      { time: "10:00", title: "1:1 con Ana", meta: "Outlook", done: false },
      { time: "10:00", title: "Revisar PR de pagos", meta: "Tarea", done: false },
      { time: "18:30", title: "Pull day", meta: "Workout", done: false }
    ],
    imports: [
      { id: 1, title: "Standup de producto", src: "Outlook", time: "09:00", keep: true },
      { id: 2, title: "Revisión de diseño", src: "Gmail", time: "10:00", keep: true },
      { id: 3, title: "Dentista", src: "Gmail", time: "16:30", keep: false }
    ]
  };

  function pct(done, total) { return total ? Math.round((done / total) * 100) : 0; }
  function stats() {
    const planDone = state.plan.filter((x) => x.done).length;
    const habitDone = state.habits.filter((x) => x.done).length;
    const todoDone = state.todos.filter((x) => x.done).length;
    return {
      day: pct(planDone + habitDone + todoDone, state.plan.length + state.habits.length + state.todos.length),
      habits: pct(habitDone, state.habits.length),
      water: pct(state.water, 8),
      todos: pct(todoDone, state.todos.length),
      plan: pct(planDone, state.plan.length),
      focus: Math.round(state.focus * 100)
    };
  }

  function ring(value, size) {
    const r = 34;
    const c = 2 * Math.PI * r;
    const off = c - (value / 100) * c;
    return (
      '<div class="ring' + (size === "lg" ? " hero-ring" : "") + '"><svg viewBox="0 0 86 86">' +
      '<circle class="t" cx="43" cy="43" r="' + r + '"></circle>' +
      '<circle class="a" cx="43" cy="43" r="' + r + '" stroke-dasharray="' + c + '" stroke-dashoffset="' + off + '"></circle>' +
      "</svg><b>" + value + "%</b></div>"
    );
  }

  function waterCup() {
    const s = stats();
    return '<button class="glasscup" data-water aria-label="Sumar vaso"><i style="height:' + s.water + '%"></i><span>' + state.water + "/8</span></button>";
  }

  function todos() {
    return state.todos.map(function (t) {
      return '<button class="todo' + (t.done ? " done" : "") + '" data-todo="' + t.id + '"><i class="tick"></i><div><b>' + t.title + "</b><small>" + t.meta + "</small></div></button>";
    }).join("");
  }

  function habits() {
    return state.habits.map(function (t) {
      return '<button class="todo' + (t.done ? " done" : "") + '" data-habit="' + t.id + '"><i class="tick"></i><div><b>' + t.title + "</b><small>Racha " + t.streak + " días</small></div></button>";
    }).join("");
  }

  function planRows() {
    return state.plan.map(function (t, i) {
      return '<button class="row' + (t.done ? " done" : "") + '" data-plan="' + i + '"><i class="tick"></i><div><b>' + t.title + "</b><small>" + t.time + " · " + t.meta + "</small></div></button>";
    }).join("");
  }

  function meters() {
    const s = stats();
    return (
      '<div class="meters">' +
      '<div class="meter">' + ring(s.day) + "<small>Día</small></div>" +
      '<div class="meter">' + ring(s.habits) + "<small>Hábitos</small></div>" +
      '<div class="meter">' + ring(s.water) + "<small>Agua</small></div>" +
      "</div>"
    );
  }

  function days() {
    return '<div class="days">' +
      [["L", "29", 40], ["M", "30", 72], ["X", "31", stats().day], ["J", "1", 20], ["V", "2", 55], ["S", "3", 10], ["D", "4", 0]]
        .map(function (d, i) {
          return '<button class="day' + (i === 2 ? " on" : "") + '"><small>' + d[0] + "</small><b>" + d[1] + "</b><small>" + d[2] + "%</small></button>";
        }).join("") + "</div>";
  }

  function deckToday() {
    const s = stats();
    return (
      '<p class="kicker">Jueves 31 diciembre</p><h1>Buenas noches, Raffy</h1>' +
      '<form class="say glass" id="say"><input placeholder="Escribe tu día en una frase"><button class="btn lit">Añadir</button></form>' +
      '<section class="glass"><h2>Hoy · ' + s.plan + '%</h2>' + planRows() +
      '<p class="lead">A las 10:00 hay 3 cosas. El aviso sale en lista.</p></section>' +
      '<section class="glass meters-card"><div class="meters"><div class="meter">' + waterCup() + "<small>Agua " + s.water + "%</small></div>" +
      '<div class="meter">' + ring(s.habits) + "<small>Hábitos</small></div>" +
      '<div class="meter">' + ring(s.focus) + "<small>Focus</small></div></div></section>" +
      days()
    );
  }

  function orbitToday() {
    const s = stats();
    return (
      '<div class="orbit-wrap fade"><div class="orbit">' +
      '<svg viewBox="0 0 250 250"><circle cx="125" cy="125" r="112" fill="none" stroke="rgba(255,255,255,.08)" stroke-width="10"/>' +
      '<circle cx="125" cy="125" r="112" fill="none" stroke="#63efb0" stroke-width="10" stroke-linecap="round" stroke-dasharray="' + (2 * Math.PI * 112) + '" stroke-dashoffset="' + (2 * Math.PI * 112 * (1 - s.day / 100)) + '"/>' +
      '<circle cx="125" cy="125" r="92" fill="none" stroke="rgba(255,255,255,.08)" stroke-width="10"/>' +
      '<circle cx="125" cy="125" r="92" fill="none" stroke="#7fd0ff" stroke-width="10" stroke-linecap="round" stroke-dasharray="' + (2 * Math.PI * 92) + '" stroke-dashoffset="' + (2 * Math.PI * 92 * (1 - s.habits / 100)) + '"/>' +
      '<circle cx="125" cy="125" r="72" fill="none" stroke="rgba(255,255,255,.08)" stroke-width="10"/>' +
      '<circle cx="125" cy="125" r="72" fill="none" stroke="#c4b5fd" stroke-width="10" stroke-linecap="round" stroke-dasharray="' + (2 * Math.PI * 72) + '" stroke-dashoffset="' + (2 * Math.PI * 72 * (1 - s.water / 100)) + '"/></svg>' +
      '<div class="core"><b>' + s.day + '%</b><small>día validado</small></div></div></div>' +
      '<p class="lead">Anillo exterior: día. Medio: hábitos. Interior: agua. Toca para actualizar.</p>' +
      '<section class="glass">' + habits() + "</section>"
    );
  }

  function hudToday() {
    const s = stats();
    return (
      '<div class="hud-frame fade"><p class="kicker">SYS · DAILYTRACKER</p><h1>' + s.day + '% ONLINE</h1>' +
      '<div class="scan"></div>' + meters() +
      "<p>PLAN " + s.plan + "% · TODO " + s.todos + "% · FOCUS " + s.focus + "%</p></div>" +
      '<section class="glass">' + planRows() + "</section>"
    );
  }

  function spineToday() {
    return (
      "<p class=\"kicker\">Línea de ahora · 10:04</p><h1>Agenda viva</h1>" +
      meters() +
      '<div class="spine">' +
      state.plan.map(function (t, i) {
        return '<article class="node glass"><button class="row' + (t.done ? " done" : "") + '" data-plan="' + i + '"><i class="tick"></i><div><b>' + t.time + " · " + t.title + "</b><small>" + t.meta + "</small></div></button></article>";
      }).join("") +
      "</div>"
    );
  }

  function cockpitToday() {
    const s = stats();
    return (
      '<p class="kicker">Bloque actual</p><h1>Revisión de diseño</h1>' +
      '<p class="lead">10:00 · Gmail · 3 ítems en esta hora</p>' +
      ring(s.focus, "lg") +
      '<button class="btn lit wide" data-remind>Ver lista de las 10:00</button>' +
      meters()
    );
  }

  function ritualToday() {
    const slides = [
      "<p class=\"kicker\">Ritual 1/4</p><h1>Plan</h1><section class=\"glass\">" + planRows() + "</section>",
      "<p class=\"kicker\">Ritual 2/4</p><h1>Agua " + stats().water + "%</h1>" + waterCup(),
      "<p class=\"kicker\">Ritual 3/4</p><h1>Hábitos " + stats().habits + "%</h1><section class=\"glass\">" + habits() + "</section>",
      "<p class=\"kicker\">Ritual 4/4</p><h1>Día " + stats().day + "%</h1>" + ring(stats().day, "lg")
    ];
    return (
      '<div class="deck slide fade">' + slides[state.ritual] +
      '<div class="say"><button class="btn" data-ritual="-1">Anterior</button><button class="btn lit" data-ritual="1">Siguiente</button></div></div>'
    );
  }

  function fusionToday() {
    const s = stats();
    return (
      "<p class=\"kicker\">Calendarios del teléfono</p><h1>Fusión del día</h1>" +
      '<div class="orbs"><div class="orb"><b>Gmail</b><span>2 reuniones</span></div><div class="orb"><b>Outlook</b><span>2 reuniones</span></div></div>' +
      '<section class="glass"><h2>Carga del día · ' + s.plan + '%</h2><p class="lead">4 reuniones detectadas ocupan el 38% de tu jornada. Valida cuáles generan aviso.</p>' +
      state.imports.map(function (ev) {
        return '<button class="cal" data-keep="' + ev.id + '"><div><b>' + ev.title + "</b><small>" + ev.time + " · " + ev.src + "</small></div><span>" + (ev.keep ? "Tomada" : "Tomar") + "</span></button>";
      }).join("") + "</section>" + meters()
    );
  }

  function starsToday() {
    return (
      "<p class=\"kicker\">Semana</p><h1>Constelación</h1>" +
      '<div class="sky-map">' +
      [40, 72, stats().day, 20, 55, 10, 0].map(function (v, i) {
        return '<button class="star" data-go="today"><b>' + v + "%</b><small>" + ["L", "M", "X", "J", "V", "S", "D"][i] + "</small></button>";
      }).join("") +
      "</div>" +
      '<section class="glass"><h2>Hoy · ' + stats().day + "%</h2>" + planRows() + "</section>"
    );
  }

  function bridgeToday() {
    const s = stats();
    return (
      '<div class="lock fade"><p class="kicker">Jueves 31</p><div class="clock">10:04</div>' +
      "<h1>" + s.day + "% del día</h1><p class=\"lead\">Siguiente aviso en lista</p></div>" +
      '<section class="glass alert-preview"><h2>10:00 · 3 cosas</h2>' +
      "<p>Revisión de diseño · Gmail</p><p>1:1 con Ana · Outlook</p><p>Revisar PR de pagos · Tarea</p>" +
      '<button class="btn lit wide" data-remind>Abrir aviso</button></section>' + meters()
    );
  }

  function orbitBlock(size) {
    const s = stats();
    return (
      '<div class="orbit-wrap"><div class="orbit' + (size === "sm" ? " sm" : "") + '">' +
      '<svg viewBox="0 0 250 250"><circle cx="125" cy="125" r="112" fill="none" stroke="rgba(255,255,255,.08)" stroke-width="10"/>' +
      '<circle cx="125" cy="125" r="112" fill="none" stroke="#63efb0" stroke-width="10" stroke-linecap="round" stroke-dasharray="' + (2 * Math.PI * 112) + '" stroke-dashoffset="' + (2 * Math.PI * 112 * (1 - s.day / 100)) + '"/>' +
      '<circle cx="125" cy="125" r="92" fill="none" stroke="rgba(255,255,255,.08)" stroke-width="10"/>' +
      '<circle cx="125" cy="125" r="92" fill="none" stroke="#7fd0ff" stroke-width="10" stroke-linecap="round" stroke-dasharray="' + (2 * Math.PI * 92) + '" stroke-dashoffset="' + (2 * Math.PI * 92 * (1 - s.habits / 100)) + '"/>' +
      '<circle cx="125" cy="125" r="72" fill="none" stroke="rgba(255,255,255,.08)" stroke-width="10"/>' +
      '<circle cx="125" cy="125" r="72" fill="none" stroke="#c4b5fd" stroke-width="10" stroke-linecap="round" stroke-dasharray="' + (2 * Math.PI * 72) + '" stroke-dashoffset="' + (2 * Math.PI * 72 * (1 - s.water / 100)) + '"/></svg>' +
      '<div class="core"><b>' + s.day + '%</b><small>día validado</small></div></div></div>' +
      '<div class="legend"><span><i style="background:#63efb0"></i>Día</span><span><i style="background:#7fd0ff"></i>Hábitos</span><span><i style="background:#c4b5fd"></i>Agua</span></div>'
    );
  }

  function spineBlock() {
    return (
      '<div class="spine">' +
      state.plan.map(function (t, i) {
        return '<article class="node glass"><button class="row' + (t.done ? " done" : "") + '" data-plan="' + i + '"><i class="tick"></i><div><b>' + t.time + " · " + t.title + "</b><small>" + t.meta + "</small></div></button></article>";
      }).join("") +
      "</div>"
    );
  }

  function hexBlock(compact) {
    const s = stats();
    return (
      '<div class="hexgrid' + (compact ? " compact" : "") + '">' +
      '<div class="hex"><div><b>' + s.day + '%</b><small>Día</small></div></div>' +
      '<div class="hex"><div><b>' + s.habits + '%</b><small>Hábitos</small></div></div>' +
      '<div class="hex"><div><b>' + s.water + '%</b><small>Agua</small></div></div>' +
      '<div class="hex"><div><b>' + s.todos + '%</b><small>Tareas</small></div></div>' +
      '<div class="hex"><div><b>' + s.plan + '%</b><small>Agenda</small></div></div>' +
      '<div class="hex"><div><b>' + s.focus + '%</b><small>Focus</small></div></div>' +
      "</div>"
    );
  }

  function deckHead() {
    return (
      '<p class="kicker">Jueves 31 diciembre</p><h1>Buenas noches, Raffy</h1>' +
      '<form class="say glass" id="say"><input placeholder="Escribe tu día en una frase"><button class="btn lit">Añadir</button></form>'
    );
  }

  function haloToday() {
    const s = stats();
    return (
      deckHead() + orbitBlock("sm") +
      '<section class="glass"><h2>Hoy · ' + s.plan + '%</h2>' + planRows() +
      '<p class="lead">A las 10:00 hay 3 cosas. El aviso sale en lista.</p></section>' +
      '<section class="glass"><div class="meters"><div class="meter">' + waterCup() + "<small>Agua " + s.water + "%</small></div>" +
      '<div class="meter">' + ring(s.habits) + "<small>Hábitos</small></div>" +
      '<div class="meter">' + ring(s.focus) + "<small>Focus</small></div></div></section>"
    );
  }

  function ridgeToday() {
    const s = stats();
    return (
      deckHead() +
      '<p class="kicker">Línea de ahora · 10:04</p>' +
      spineBlock() +
      '<section class="glass"><div class="meters"><div class="meter">' + waterCup() + "<small>Agua " + s.water + "%</small></div>" +
      '<div class="meter">' + ring(s.day) + "<small>Día</small></div>" +
      '<div class="meter">' + ring(s.habits) + "<small>Hábitos</small></div></div></section>"
    );
  }

  function hexdeckToday() {
    const s = stats();
    return (
      deckHead() + hexBlock(true) +
      '<section class="glass"><h2>Plan · ' + s.plan + '%</h2>' + planRows() + "</section>" +
      '<section class="glass"><div class="meters"><div class="meter">' + waterCup() + "<small>Agua " + s.water + "%</small></div>" +
      '<div class="meter">' + ring(s.habits) + "<small>Hábitos</small></div>" +
      '<div class="meter">' + ring(s.focus) + "<small>Focus</small></div></div></section>" +
      '<section class="glass"><h2>Hábitos ' + s.habits + '%</h2>' + habits() + "</section>"
    );
  }

  function orbitlineToday() {
    return (
      '<p class="kicker">Orbit + Spine</p><h1>El día en órbita</h1>' +
      orbitBlock("sm") +
      '<p class="kicker">Línea de ahora · 10:04</p>' +
      spineBlock()
    );
  }

  function hexlineToday() {
    return (
      '<p class="kicker">Lattice + Spine</p><h1>Estado y agenda</h1>' +
      hexBlock(true) +
      '<p class="kicker">Línea de ahora · 10:04</p>' +
      spineBlock()
    );
  }

  function nexusToday() {
    const s = stats();
    return (
      deckHead() +
      orbitBlock("sm") +
      hexBlock(true) +
      spineBlock() +
      '<section class="glass"><div class="meters"><div class="meter">' + waterCup() + "<small>Agua " + s.water + "%</small></div>" +
      '<div class="meter">' + ring(s.habits) + "<small>Hábitos</small></div>" +
      '<div class="meter">' + ring(s.focus) + "<small>Focus</small></div></div></section>"
    );
  }

  function latticeToday() {
    const s = stats();
    return (
      "<p class=\"kicker\">Malla</p><h1>Estado del día</h1>" +
      '<div class="hexgrid">' +
      '<div class="hex"><div><b>' + s.day + '%</b><small>Día</small></div></div>' +
      '<div class="hex"><div><b>' + s.habits + '%</b><small>Hábitos</small></div></div>' +
      '<div class="hex"><div><b>' + s.water + '%</b><small>Agua</small></div></div>' +
      '<div class="hex"><div><b>' + s.todos + '%</b><small>Tareas</small></div></div>' +
      '<div class="hex"><div><b>' + s.plan + '%</b><small>Agenda</small></div></div>' +
      '<div class="hex"><div><b>' + s.focus + '%</b><small>Focus</small></div></div>' +
      "</div><section class=\"glass\">" + todos() + "</section>"
    );
  }

  function today() {
    const map = {
      deck: deckToday, orbit: orbitToday, hud: hudToday, spine: spineToday, cockpit: cockpitToday,
      ritual: ritualToday, fusion: fusionToday, stars: starsToday, bridge: bridgeToday, lattice: latticeToday,
      halo: haloToday, ridge: ridgeToday, hexdeck: hexdeckToday, orbitline: orbitlineToday,
      hexline: hexlineToday, nexus: nexusToday
    };
    return '<section class="fade">' + (map[layout()] || deckToday)() + "</section>";
  }

  function screenHtml() {
    if (state.screen === "today") return today();
    if (state.screen === "agenda") return '<section class="fade"><p class="kicker">Agenda</p><h1>Jueves 31 · ' + stats().plan + '%</h1><section class="glass">' + planRows() + "</section></section>";
    if (state.screen === "todos") return '<section class="fade"><p class="kicker">To-dos</p><h1>Pendientes · ' + stats().todos + '%</h1><section class="glass">' + todos() + "</section></section>";
    if (state.screen === "habits") return '<section class="fade"><p class="kicker">Hábitos</p><h1>Racha y %</h1>' + ring(stats().habits, "lg") + '<section class="glass">' + habits() + "</section></section>";
    if (state.screen === "more") {
      return '<section class="fade"><p class="kicker">Más</p><h1>El resto del día</h1><section class="glass">' +
        '<button class="row" data-go="calendars"><div><b>Calendarios</b><small>Gmail y Outlook</small></div></button>' +
        '<button class="row" data-go="focus"><div><b>Focus</b><small>' + stats().focus + '%</small></div></button>' +
        '<button class="row" data-remind><div><b>Recordatorios</b><small>Aviso en lista</small></div></button>' +
        "</section></section>";
    }
    if (state.screen === "calendars") {
      return '<section class="fade"><p class="kicker">Teléfono</p><h1>Validar reuniones</h1><section class="glass">' +
        state.imports.map(function (ev) {
          return '<button class="cal" data-keep="' + ev.id + '"><div><b>' + ev.title + "</b><small>" + ev.time + " · " + ev.src + "</small></div><span>" + (ev.keep ? "Tomada" : "Tomar") + "</span></button>";
        }).join("") + "</section></section>";
    }
    if (state.screen === "focus") return '<section class="fade"><p class="kicker">Focus</p><h1>25 min</h1>' + ring(stats().focus, "lg") + '<button class="btn lit wide" data-focus>Avanzar foco</button></section>';
    return today();
  }

  function render() {
    document.getElementById("phone").innerHTML =
      '<div class="sky"><canvas id="sky"></canvas></div><div class="shade"></div>' +
      '<div class="ui"><div class="status"><span>9:41</span><span>DailyTracker</span></div>' +
      '<div class="view">' + screenHtml() + "</div>" +
      '<nav class="dock">' +
      [["today", "Hoy"], ["agenda", "Agenda"], ["todos", "Tareas"], ["habits", "Hábitos"], ["more", "Más"]]
        .map(function (x) { return '<button class="' + (state.screen === x[0] || (x[0] === "more" && ["calendars", "focus"].includes(state.screen)) ? "on" : "") + '" data-go="' + x[0] + '">' + x[1] + "</button>"; }).join("") +
      "</nav></div>" +
      (state.reminder ? '<div class="veil" data-close></div><div class="alert"><p class="kicker">Ahora · 10:00</p><h2>3 cosas a esta hora</h2><ul><li><b>Revisión de diseño</b><small>Gmail · reunión</small></li><li><b>1:1 con Ana</b><small>Outlook · reunión</small></li><li><b>Revisar PR de pagos</b><small>Tarea pendiente</small></li></ul><button class="btn lit wide" data-close>Abrir lista</button></div>' : "");
    paintSky();
  }

  let skyRaf = 0;
  function paintSky() {
    const c = document.getElementById("sky");
    if (!c) return;
    if (skyRaf) cancelAnimationFrame(skyRaf);
    const ctx = c.getContext("2d");
    const w = (c.width = c.clientWidth * 2);
    const h = (c.height = c.clientHeight * 2);
    let t = 0;
    function frame() {
      if (!document.getElementById("sky")) return;
      t += 0.008;
      ctx.clearRect(0, 0, w, h);
      const g = ctx.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, "#102018");
      g.addColorStop(0.45, "#071018");
      g.addColorStop(1, "#05070b");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 40; i++) {
        ctx.fillStyle = "rgba(220,235,255," + (0.25 + (i % 5) * 0.08) + ")";
        ctx.fillRect((i * 97) % w, (i * 53) % (h * 0.45), 2, 2);
      }
      ctx.beginPath();
      for (let x = 0; x <= w; x += 8) {
        const y = h * 0.28 + Math.sin(x * 0.01 + t) * 36 + Math.sin(x * 0.02 - t * 1.4) * 18;
        if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.lineTo(w, 0); ctx.lineTo(0, 0); ctx.closePath();
      const ag = ctx.createLinearGradient(0, 0, w, h * 0.4);
      ag.addColorStop(0, "rgba(40,255,170,.0)");
      ag.addColorStop(0.4, "rgba(70,255,180,.28)");
      ag.addColorStop(1, "rgba(120,90,255,.12)");
      ctx.fillStyle = ag;
      ctx.fill();
      skyRaf = requestAnimationFrame(frame);
    }
    frame();
  }

  document.addEventListener("click", function (e) {
    const go = e.target.closest("[data-go]");
    if (go) { state.screen = go.getAttribute("data-go"); return render(); }
    const todo = e.target.closest("[data-todo]");
    if (todo) { const item = state.todos.find((x) => x.id === Number(todo.getAttribute("data-todo"))); if (item) item.done = !item.done; return render(); }
    const habit = e.target.closest("[data-habit]");
    if (habit) { const item = state.habits.find((x) => x.id === Number(habit.getAttribute("data-habit"))); if (item) item.done = !item.done; return render(); }
    const plan = e.target.closest("[data-plan]");
    if (plan) { state.plan[Number(plan.getAttribute("data-plan"))].done = !state.plan[Number(plan.getAttribute("data-plan"))].done; return render(); }
    const keep = e.target.closest("[data-keep]");
    if (keep) { const item = state.imports.find((x) => x.id === Number(keep.getAttribute("data-keep"))); if (item) item.keep = !item.keep; return render(); }
    if (e.target.closest("[data-water]")) { state.water = state.water >= 8 ? 0 : state.water + 1; return render(); }
    if (e.target.closest("[data-remind]")) { state.reminder = true; return render(); }
    if (e.target.closest("[data-close]")) { state.reminder = false; return render(); }
    if (e.target.closest("[data-focus]")) { state.focus = Math.min(1, state.focus + 0.12); return render(); }
    const ritual = e.target.closest("[data-ritual]");
    if (ritual) { state.ritual = (state.ritual + Number(ritual.getAttribute("data-ritual")) + 4) % 4; return render(); }
    const jump = e.target.closest("[data-jump]");
    if (jump) { state.screen = jump.getAttribute("data-jump"); return render(); }
  });

  document.addEventListener("submit", function (e) {
    if (e.target.id === "say") {
      e.preventDefault();
      const v = e.target.querySelector("input").value.trim();
      if (v) state.todos.unshift({ id: Date.now(), title: v, meta: "Hoy", done: false });
      render();
    }
  });

  document.addEventListener("DOMContentLoaded", render);
})();
