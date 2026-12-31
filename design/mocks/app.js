(function () {
  const NAV = [
    ["today", "Hoy"],
    ["day", "Agenda"],
    ["todos", "Tareas"],
    ["week", "Semana"],
    ["more", "Más"]
  ];

  const MORE = [
    ["habits", "Hábitos"],
    ["focus", "Focus"],
    ["goals", "Metas"],
    ["workout", "Workout"],
    ["journal", "Diario"],
    ["calendars", "Calendarios"],
    ["imports", "Reuniones detectadas"],
    ["reminders", "Recordatorios"],
    ["settings", "Ajustes"]
  ];

  const state = {
    screen: "welcome",
    name: "Raffy",
    water: 3,
    gmail: true,
    outlook: true,
    toast: "",
    addOpen: false,
    reminderOpen: false,
    focusOn: false,
    imported: [
      { id: 1, src: "Outlook", title: "Standup de producto", time: "09:00", keep: true },
      { id: 2, src: "Gmail", title: "Revisión de diseño", time: "10:00", keep: true },
      { id: 3, src: "Outlook", title: "1:1 con Ana", time: "10:00", keep: true },
      { id: 4, src: "Gmail", title: "Dentista", time: "16:30", keep: false }
    ],
    todos: [
      { id: 1, title: "Cerrar factura de diciembre", when: "Hoy · 11:30", done: false, late: false },
      { id: 2, title: "Revisar PR de pagos", when: "Hoy · 10:00", done: false, late: false },
      { id: 3, title: "Comprar agua", when: "Ayer", done: false, late: true },
      { id: 4, title: "Enviar resumen semanal", when: "Hoy · 17:00", done: true, late: false }
    ],
    habits: [
      { id: 1, title: "Estirar 10 min", done: true, streak: 12 },
      { id: 2, title: "Leer 20 páginas", done: false, streak: 5 },
      { id: 3, title: "Creatina", done: true, streak: 21 },
      { id: 4, title: "Caminar", done: false, streak: 3 }
    ]
  };

  const AGENDA = [
    { time: "08:00", title: "Plan del día", kind: "ritual", meta: "3 min" },
    { time: "09:00", title: "Standup de producto", kind: "meet", meta: "Outlook · 25 min", src: "Outlook" },
    { time: "10:00", title: "Revisión de diseño", kind: "meet", meta: "Gmail · 45 min", src: "Gmail" },
    { time: "10:00", title: "1:1 con Ana", kind: "meet", meta: "Outlook · 30 min", src: "Outlook" },
    { time: "10:00", title: "Revisar PR de pagos", kind: "task", meta: "Tarea pendiente" },
    { time: "11:30", title: "Cerrar factura de diciembre", kind: "task", meta: "Tarea" },
    { time: "13:00", title: "Almuerzo", kind: "break", meta: "Protegido" },
    { time: "16:30", title: "Dentista", kind: "meet", meta: "Gmail · 60 min", src: "Gmail" },
    { time: "18:30", title: "Gym · pull day", kind: "habit", meta: "45 min" }
  ];

  const WEEK = [
    { d: "Lun", n: "29", load: 3 },
    { d: "Mar", n: "30", load: 5 },
    { d: "Mié", n: "31", load: 6, today: true },
    { d: "Jue", n: "1", load: 2 },
    { d: "Vie", n: "2", load: 4 },
    { d: "Sáb", n: "3", load: 1 },
    { d: "Dom", n: "4", load: 0 }
  ];

  function toast(msg) {
    state.toast = msg;
    render();
    setTimeout(function () {
      if (state.toast === msg) {
        state.toast = "";
        render();
      }
    }, 1800);
  }

  function go(screen) {
    state.screen = screen;
    state.addOpen = false;
    render();
  }

  function chromeNav() {
    const nav = document.body.dataset.nav || "tabs";
    if (state.screen === "welcome" || state.screen === "calendars") return "";
    const active = ["habits", "focus", "goals", "workout", "journal", "calendars", "imports", "reminders", "settings"].includes(state.screen)
      ? "more"
      : state.screen;
    return (
      '<nav class="tabbar ' + nav + '" aria-label="Menús">' +
      NAV.map(function (item) {
        return (
          '<button type="button" class="tab' +
          (active === item[0] ? " on" : "") +
          '" data-go="' +
          item[0] +
          '"><span class="tab-ico"></span>' +
          item[1] +
          "</button>"
        );
      }).join("") +
      "</nav>"
    );
  }

  function head(kicker, title, extra) {
    return (
      '<header class="top fade">' +
      '<p class="kicker">' + kicker + "</p>" +
      "<h1>" + title + "</h1>" +
      (extra || "") +
      "</header>"
    );
  }

  function welcome() {
    return (
      '<section class="screen welcome fade">' +
      '<div class="hero-mark"></div>' +
      "<p class=\"kicker\">DailyTracker</p>" +
      "<h1>Tu día, tus reuniones y tus pendientes en un solo lugar.</h1>" +
      "<p class=\"lead\">Versión mobile del planner: agenda, to-dos, hábitos y recordatorios que se agrupan cuando coinciden a la misma hora.</p>" +
      '<label class="field">Tu nombre<input id="name" value="' + state.name + '" maxlength="24"></label>' +
      '<button class="btn solid" data-go="calendars">Empezar</button>' +
      "</section>"
    );
  }

  function calendars() {
    return (
      '<section class="screen fade">' +
      head("Paso 2", "Conecta tus calendarios", "<p class=\"lead\">DailyTracker lee las reuniones del teléfono y te pide validarlas antes de crear recordatorios.</p>") +
      '<button class="cal-card' + (state.gmail ? " on" : "") + '" data-cal="gmail"><b>Gmail</b><span>' +
      (state.gmail ? "Conectado · 2 reuniones hoy" : "Tocar para conectar") +
      "</span></button>" +
      '<button class="cal-card' + (state.outlook ? " on" : "") + '" data-cal="outlook"><b>Outlook</b><span>' +
      (state.outlook ? "Conectado · 2 reuniones hoy" : "Tocar para conectar") +
      "</span></button>" +
      '<button class="btn solid" data-go="imports">Revisar reuniones</button>' +
      '<button class="btn ghost" data-go="today">Ahora no</button>' +
      "</section>"
    );
  }

  function imports() {
    return (
      '<section class="screen fade">' +
      head("Calendarios", "Validar reuniones", "<p class=\"lead\">Toma las que quieres seguir. Las demás no generan recordatorio.</p>") +
      state.imported
        .map(function (ev) {
          return (
            '<article class="row import' + (ev.keep ? " on" : "") + '">' +
            '<div><b>' + ev.title + "</b><small>" + ev.time + " · " + ev.src + "</small></div>" +
            '<button class="chip" data-keep="' + ev.id + '">' + (ev.keep ? "Tomada" : "Tomar") + "</button>" +
            "</article>"
          );
        })
        .join("") +
      '<button class="btn solid" data-go="today">Usar estas reuniones</button>' +
      "</section>"
    );
  }

  function todayDashboard() {
    const open = state.todos.filter(function (t) { return !t.done; }).length;
    return (
      head("Jueves 31 diciembre", "Buenas noches, " + state.name,
        '<form class="say" id="say"><input placeholder="Escribe tu día en una frase" maxlength="120"><button class="btn solid" type="submit">Añadir</button></form>') +
      '<div class="grid-home">' +
      '<article class="card plan"><div class="card-h"><h2>Hoy</h2><button class="link" data-go="day">Agenda</button></div>' +
      AGENDA.slice(1, 5).map(itemRow).join("") +
      '<p class="cluster-note">A las 10:00 hay 3 cosas. El recordatorio sale en lista.</p></article>' +
      '<article class="card"><div class="card-h"><h2>Tareas</h2><span>' + open + " abiertas</span></div>" +
      state.todos.slice(0, 3).map(todoRow).join("") +
      "</article>" +
      '<article class="card water"><div class="card-h"><h2>Agua</h2><span>' + state.water + " / 8</span></div>" +
      '<button class="glass" data-water aria-label="Sumar vaso"><i style="height:' + state.water * 12 + '%"></i></button></article>' +
      '<article class="card"><div class="card-h"><h2>Hábitos</h2><button class="link" data-go="habits">Ver</button></div>' +
      state.habits.slice(0, 3).map(habitRow).join("") +
      "</article></div>"
    );
  }

  function todayTimeline() {
    return (
      head("Agenda viva", "Hoy, hora a hora", "<p class=\"lead\">La línea de ahora marca lo que sigue. Si coinciden varios ítems, se apilan.</p>") +
      '<div class="timeline">' + groupedAgenda() + "</div>"
    );
  }

  function todayInbox() {
    return (
      head("Captura primero", "Bandeja del día", "<p class=\"lead\">Anota rápido. Luego la agenda y los calendarios acomodan la hora.</p>") +
      '<form class="say" id="say"><input placeholder="Nueva tarea o reunión" maxlength="120"><button class="btn solid" type="submit">Guardar</button></form>' +
      state.todos.map(todoRow).join("") +
      '<article class="card"><div class="card-h"><h2>Siguiente bloque</h2><span>10:00</span></div>' +
      "<p>3 recordatorios juntos: diseño, 1:1 con Ana y revisar PR.</p>" +
      '<button class="btn" data-remind>Ver lista</button></article>'
    );
  }

  function todayFocus() {
    return (
      '<section class="focus-hero fade">' +
      "<p class=\"kicker\">Ahora</p>" +
      "<h1>Revisión de diseño</h1>" +
      "<p class=\"lead\">10:00 · Gmail · quedan 18 min para el bloque de las 10.</p>" +
      '<div class="focus-ring"><span>18:00</span></div>' +
      '<button class="btn solid" data-remind>Ver las 3 cosas de esta hora</button>' +
      '<button class="btn ghost" data-go="day">Abrir agenda</button>' +
      "</section>"
    );
  }

  function todayBento() {
    return (
      head("Mosaico", "Tu día en piezas") +
      '<div class="bento">' +
      '<article class="tile wide"><b>10:00 · 3 ítems</b><span>Diseño, Ana y PR</span></article>' +
      '<article class="tile"><b>' + state.todos.filter(function (t) { return !t.done; }).length + '</b><span>Tareas</span></article>' +
      '<article class="tile"><b>' + state.water + '/8</b><span>Agua</span></article>' +
      '<article class="tile tall"><b>Standup</b><span>09:00 Outlook</span></article>' +
      '<article class="tile"><b>Focus</b><span>25 min</span></article>' +
      '<article class="tile wide"><b>Hábitos 2/4</b><span>Racha de creatina: 21</span></article>' +
      "</div>"
    );
  }

  function todayPage() {
    return (
      head("Página del día", "Jueves 31") +
      '<article class="paper-page">' +
      "<h2>Prioridades</h2><ol><li>Cerrar factura</li><li>Revisión de diseño</li><li>1:1 con Ana</li></ol>" +
      "<h2>Horario</h2>" +
      AGENDA.slice(1, 6).map(itemRow).join("") +
      "<h2>Notas</h2><p>Si coinciden varias cosas a las 10, el aviso llega como lista.</p>" +
      "</article>"
    );
  }

  function today() {
    const home = document.body.dataset.home || "dashboard";
    const map = {
      dashboard: todayDashboard,
      timeline: todayTimeline,
      inbox: todayInbox,
      focus: todayFocus,
      bento: todayBento,
      page: todayPage
    };
    return '<section class="screen today fade">' + (map[home] || todayDashboard)() + "</section>";
  }

  function itemRow(item) {
    return (
      '<div class="row kind-' + item.kind + '"><time>' + item.time + "</time><div><b>" + item.title +
      "</b><small>" + item.meta + "</small></div></div>"
    );
  }

  function todoRow(todo) {
    return (
      '<button type="button" class="row todo' + (todo.done ? " done" : "") + (todo.late ? " late" : "") + '" data-todo="' + todo.id + '">' +
      '<i class="check"></i><div><b>' + todo.title + "</b><small>" + todo.when + "</small></div></button>"
    );
  }

  function habitRow(habit) {
    return (
      '<button type="button" class="row habit' + (habit.done ? " done" : "") + '" data-habit="' + habit.id + '">' +
      '<i class="check"></i><div><b>' + habit.title + "</b><small>Racha " + habit.streak + " días</small></div></button>"
    );
  }

  function groupedAgenda() {
    const groups = {};
    AGENDA.forEach(function (item) {
      groups[item.time] = groups[item.time] || [];
      groups[item.time].push(item);
    });
    return Object.keys(groups)
      .map(function (time) {
        const items = groups[time];
        return (
          '<section class="slot' + (items.length > 1 ? " multi" : "") + '">' +
          "<header><time>" + time + "</time>" +
          (items.length > 1 ? '<span class="pill">' + items.length + " a esta hora</span>" : "") +
          "</header>" +
          items.map(function (item) {
            return '<article class="card slim kind-' + item.kind + '"><b>' + item.title + "</b><small>" + item.meta + "</small></article>";
          }).join("") +
          "</section>"
        );
      })
      .join("");
  }

  function day() {
    return (
      '<section class="screen fade">' +
      head("Agenda", "Jueves 31", "<p class=\"lead\">Reuniones tomadas de Gmail y Outlook, más las tareas que pusiste tú.</p>") +
      '<div class="timeline">' + groupedAgenda() + "</div></section>"
    );
  }

  function todos() {
    return (
      '<section class="screen fade">' +
      head("To-dos", "Pendientes", "<p class=\"lead\">Marca, aplaza o deja que el recordatorio te avise a la hora.</p>") +
      '<div class="filters"><span class="chip on">Hoy</span><span class="chip">Atrasadas</span><span class="chip">Hechas</span></div>' +
      state.todos.map(todoRow).join("") +
      "</section>"
    );
  }

  function week() {
    return (
      '<section class="screen fade">' +
      head("Semana", "29 dic — 4 ene") +
      '<div class="weekstrip">' +
      WEEK.map(function (d) {
        return '<button class="daycell' + (d.today ? " on" : "") + '" data-go="day"><small>' + d.d + "</small><b>" + d.n + "</b><i style=\"--l:" + d.load + "\"></i></button>";
      }).join("") +
      "</div>" +
      '<article class="card"><h2>Carga de hoy</h2><p>6 bloques · 2 calendarios · 3 coinciden a las 10:00.</p></article>' +
      AGENDA.filter(function (i) { return i.kind === "meet"; }).map(itemRow).join("") +
      "</section>"
    );
  }

  function more() {
    return (
      '<section class="screen fade">' +
      head("Más", "El resto del planner") +
      MORE.map(function (item) {
        return '<button class="row linkish" data-go="' + item[0] + '"><b>' + item[1] + "</b><span>›</span></button>";
      }).join("") +
      "</section>"
    );
  }

  function habits() {
    return (
      '<section class="screen fade">' +
      head("Hábitos", "Rachas de hoy") +
      state.habits.map(habitRow).join("") +
      "</section>"
    );
  }

  function focus() {
    return (
      '<section class="screen fade">' +
      head("Focus", state.focusOn ? "En curso" : "Listo para empezar") +
      '<div class="focus-ring big"><span>' + (state.focusOn ? "24:12" : "25:00") + "</span></div>" +
      '<button class="btn solid" data-focus>' + (state.focusOn ? "Pausar" : "Empezar 25 min") + "</button>" +
      '<p class="lead">Cuando termina, el aviso llega igual que una reunión.</p>' +
      "</section>"
    );
  }

  function goals() {
    return (
      '<section class="screen fade">' +
      head("Metas", "Este mes") +
      '<article class="card"><b>Cerrar 8 facturas</b><div class="bar"><i style="width:62%"></i></div><small>5 de 8</small></article>' +
      '<article class="card"><b>Leer 2 libros</b><div class="bar"><i style="width:40%"></i></div><small>Meditaciones · pág. 142</small></article>' +
      '<article class="card"><b>Entrenar 12 veces</b><div class="bar"><i style="width:75%"></i></div><small>9 de 12</small></article>' +
      "</section>"
    );
  }

  function workout() {
    return (
      '<section class="screen fade">' +
      head("Workout", "Pull day", "<p class=\"lead\">45 min · último registro al lado de cada serie.</p>") +
      '<article class="card"><b>Dominadas</b><small>3 × 8 · última vez 3 × 7</small></article>' +
      '<article class="card"><b>Remo con barra</b><small>4 × 8 · 70 kg</small></article>' +
      '<article class="card"><b>Curl martillo</b><small>3 × 12 · 14 kg</small></article>' +
      '<button class="btn solid" data-toast="Serie guardada">Registrar serie</button>' +
      "</section>"
    );
  }

  function journal() {
    return (
      '<section class="screen fade">' +
      head("Diario", "Cierre del día") +
      '<article class="card"><p>Hoy el bloque de las 10 se llenó. Mañana dejo una sola reunión a esa hora.</p></article>' +
      '<label class="field">Nota de hoy<textarea rows="5" placeholder="Qué salió bien, qué queda"></textarea></label>' +
      '<button class="btn solid" data-toast="Nota guardada en este mock">Guardar</button>' +
      "</section>"
    );
  }

  function reminders() {
    return (
      '<section class="screen fade">' +
      head("Recordatorios", "A tu manera") +
      '<article class="row"><div><b>Reuniones</b><small>15 min antes</small></div><span class="chip on">On</span></article>' +
      '<article class="row"><div><b>Tareas pendientes</b><small>A la hora exacta</small></div><span class="chip on">On</span></article>' +
      '<article class="row"><div><b>Agrupar si coinciden</b><small>Lista notable, no 3 avisos</small></div><span class="chip on">On</span></article>' +
      '<article class="row"><div><b>Hábitos</b><small>Solo si siguen abiertos</small></div><span class="chip">Off</span></article>' +
      '<button class="btn solid" data-remind>Probar aviso de las 10:00</button>' +
      "</section>"
    );
  }

  function settings() {
    return (
      '<section class="screen fade">' +
      head("Ajustes", state.name) +
      '<article class="row"><div><b>Gmail</b><small>' + (state.gmail ? "Conectado" : "Sin conectar") + "</small></div></article>" +
      '<article class="row"><div><b>Outlook</b><small>' + (state.outlook ? "Conectado" : "Sin conectar") + "</small></div></article>" +
      '<article class="row"><div><b>Semana empieza</b><small>Lunes</small></div></article>' +
      '<article class="row"><div><b>Reloj</b><small>24 h</small></div></article>' +
      '<button class="btn ghost" data-go="calendars">Gestionar calendarios</button>' +
      "</section>"
    );
  }

  function addSheet() {
    if (!state.addOpen) return "";
    return (
      '<div class="sheet-back" data-close></div>' +
      '<form class="sheet" id="addForm">' +
      "<h2>Añadir</h2>" +
      '<label class="field">Qué<input name="title" placeholder="Reunión, tarea o hábito" required></label>' +
      '<div class="seg"><button type="button" class="chip on">Tarea</button><button type="button" class="chip">Reunión</button><button type="button" class="chip">Hábito</button></div>' +
      '<label class="field">Hora<input name="time" value="10:00"></label>' +
      '<button class="btn solid" type="submit">Guardar en hoy</button>' +
      "</form>"
    );
  }

  function reminderSheet() {
    if (!state.reminderOpen) return "";
    return (
      '<div class="alert-layer">' +
      '<div class="alert-card pulse">' +
      "<p class=\"kicker\">Ahora · 10:00</p>" +
      "<h2>3 cosas a esta hora</h2>" +
      "<ul>" +
      "<li><b>Revisión de diseño</b><span>Gmail · reunión</span></li>" +
      "<li><b>1:1 con Ana</b><span>Outlook · reunión</span></li>" +
      "<li><b>Revisar PR de pagos</b><span>Tarea pendiente</span></li>" +
      "</ul>" +
      '<div class="alert-actions">' +
      '<button class="btn" data-close-remind>Posponer 10 min</button>' +
      '<button class="btn solid" data-close-remind>Abrir lista</button>' +
      "</div></div></div>"
    );
  }

  function render() {
    const views = {
      welcome: welcome,
      calendars: calendars,
      imports: imports,
      today: today,
      day: day,
      todos: todos,
      week: week,
      more: more,
      habits: habits,
      focus: focus,
      goals: goals,
      workout: workout,
      journal: journal,
      reminders: reminders,
      settings: settings
    };
    const view = views[state.screen] || today;
    const showFab = !["welcome", "calendars"].includes(state.screen);
    document.getElementById("phone").innerHTML =
      '<div class="status"><span>9:41</span><span>DailyTracker</span></div>' +
      '<div class="viewport">' +
      view() +
      "</div>" +
      chromeNav() +
      (showFab ? '<button class="fab" data-add aria-label="Añadir">+</button>' : "") +
      addSheet() +
      reminderSheet() +
      (state.toast ? '<div class="toast">' + state.toast + "</div>" : "");
  }

  document.addEventListener("click", function (e) {
    const goBtn = e.target.closest("[data-go]");
    if (goBtn) return go(goBtn.getAttribute("data-go"));
    const cal = e.target.closest("[data-cal]");
    if (cal) {
      const key = cal.getAttribute("data-cal");
      state[key] = !state[key];
      return render();
    }
    const keep = e.target.closest("[data-keep]");
    if (keep) {
      const item = state.imported.find(function (x) { return x.id === Number(keep.getAttribute("data-keep")); });
      if (item) item.keep = !item.keep;
      return render();
    }
    const todo = e.target.closest("[data-todo]");
    if (todo) {
      const item = state.todos.find(function (x) { return x.id === Number(todo.getAttribute("data-todo")); });
      if (item) item.done = !item.done;
      return render();
    }
    const habit = e.target.closest("[data-habit]");
    if (habit) {
      const item = state.habits.find(function (x) { return x.id === Number(habit.getAttribute("data-habit")); });
      if (item) item.done = !item.done;
      return render();
    }
    if (e.target.closest("[data-water]")) {
      state.water = state.water >= 8 ? 0 : state.water + 1;
      return render();
    }
    if (e.target.closest("[data-add]")) {
      state.addOpen = true;
      return render();
    }
    if (e.target.closest("[data-close]")) {
      state.addOpen = false;
      return render();
    }
    if (e.target.closest("[data-remind]")) {
      state.reminderOpen = true;
      return render();
    }
    if (e.target.closest("[data-close-remind]")) {
      state.reminderOpen = false;
      return render();
    }
    if (e.target.closest("[data-focus]")) {
      state.focusOn = !state.focusOn;
      return render();
    }
    const t = e.target.closest("[data-toast]");
    if (t) return toast(t.getAttribute("data-toast"));
    const jump = e.target.closest("[data-jump]");
    if (jump) return go(jump.getAttribute("data-jump"));
  });

  document.addEventListener("submit", function (e) {
    if (e.target.id === "say" || e.target.id === "addForm") {
      e.preventDefault();
      const input = e.target.querySelector("input");
      const title = (input && input.value.trim()) || "Nueva tarea";
      state.todos.unshift({ id: Date.now(), title: title, when: "Hoy", done: false, late: false });
      state.addOpen = false;
      toast("Añadido a hoy");
    }
    if (e.target.id === "nameForm") {
      e.preventDefault();
    }
  });

  document.addEventListener("input", function (e) {
    if (e.target.id === "name") state.name = e.target.value || "Raffy";
  });

  document.addEventListener("DOMContentLoaded", function () {
    const params = new URLSearchParams(location.search);
    const start = document.body.dataset.start || params.get("screen");
    if (params.get("embed") === "1") {
      document.body.classList.add("embed");
      state.screen = "today";
    }
    if (start) state.screen = start;
    render();
    if (document.body.dataset.remind === "1" || params.get("remind") === "1") {
      state.reminderOpen = true;
      render();
    }
  });

  window.DT = { go: go, remind: function () { state.reminderOpen = true; render(); } };
})();
