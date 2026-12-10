(() => {
  "use strict";
  const months = ["محرم", "صفر", "ربيع الأول", "ربيع الآخر", "جمادى الأولى", "جمادى الآخرة", "رجب", "شعبان", "رمضان", "شوال", "ذو القعدة", "ذو الحجة"];
  const weekdays = ["الأحد", "الاثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"];
  const visits = ["أمير المؤمنين والسيدة فاطمة الزهراء (ع)", "الإمامين الحسن والحسين (ع)", "الأئمة زين العابدين والباقر والصادق (ع)", "الأئمة الكاظم والرضا والجواد والهادي (ع)", "الإمام الحسن العسكري (ع)", "الإمام المهدي (عج)", "النبي محمد (صلى الله عليه وآله وسلم)"];
  const prayers = ["الفجر", "الشروق", "الظهر", "العصر", "المغرب", "العشاء"];
  const number = new Intl.NumberFormat("ar-BH-u-nu-arab", { useGrouping: false });
  const civil = new Intl.DateTimeFormat("ar-BH-u-ca-gregory-nu-arab", { timeZone: "UTC", dateStyle: "long" });
  const monthYear = new Intl.DateTimeFormat("ar-BH-u-ca-gregory-nu-arab", { timeZone: "UTC", month: "long", year: "numeric" });
  const bahrainDate = new Intl.DateTimeFormat("en-CA", {timeZone: "Asia/Bahrain", year: "numeric", month: "2-digit", day: "2-digit"});
  const byId = id => document.getElementById(id);
  const dayDialog = byId("day-dialog");
  const mobileView = window.matchMedia("(max-width: 800px), (pointer: coarse) and (max-height: 600px)");
  const stamp = iso => new Date(iso + "T12:00:00Z");
  const dateParts = bahrainDate.formatToParts(new Date()).reduce((parts, item) => {
    parts[item.type] = item.value;
    return parts;
  }, {});
  const today = [dateParts.year, dateParts.month, dateParts.day].join("-");
  const byDate = new Map();
  const cursor = stamp(calendarData.firstDate);
  const year = number.format(calendarData.year) + " هـ";
  const pages = calendarData.months.map((clocks, month) => clocks.map((clock, i) => {
    const iso = cursor.toISOString().slice(0, 10);
    const day = { iso, month, day: i + 1, weekday: cursor.getUTCDay(), clock, occasion: calendarData.occasions[iso] };
    byDate.set(iso, day);
    cursor.setUTCDate(cursor.getUTCDate() + 1);
    return day;
  }));
  const agenda = new Map();
  for (const meeting of [...meetings].sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time))) {
    for (const iso of new Set([meeting.date, meeting.occasionDate])) {
      if (!agenda.has(iso)) agenda.set(iso, []);
      agenda.get(iso).push(meeting);
    }
  }
  function node(tag, text, className) {
    const el = document.createElement(tag);
    if (text !== undefined) el.textContent = text;
    if (className) el.className = className;
    return el;
  }
  function clockText(raw) {
    const digits = raw.replace(":", "");
    const h = Number(digits.slice(0, 2));
    return number.format(h % 12 || 12) + ":" + digits.slice(2).replace(/\d/g, digit => number.format(Number(digit))) + (h < 12 ? " ص" : " م");
  }
  function dailyActs(day) {
    const list = ["قراءة دعاء يوم " + weekdays[day.weekday] + " وزيارة " + visits[day.weekday] + "."];
    if (day.weekday === 5) list.push("غُسل الجمعة والإكثار من الصلاة على محمد وآل محمد.");
    if (day.month === 6) list.push("الإكثار من الاستغفار في شهر رجب.");
    if (day.month === 7) list.push("الصلاة الشعبانية عند الزوال.");
    if (day.month === 8) {
      list.push("تلاوة القرآن والدعاء في شهر رمضان.");
      if ([18, 20, 22].includes(day.day)) list.push("بعد المغرب تبدأ إحدى ليالي القدر، ومن أعمالها الغُسل وإحياء الليل بالدعاء.");
    }
    if (day.month === 11 && day.day === 9) list.push("قراءة دعاء الإمام الحسين (ع) يوم عرفة.");
    if (day.month === 0 && day.day === 10) list.push("قراءة زيارة عاشوراء.");
    return list;
  }
  function makeDay(item, selected) {
    const button = node("button");
    button.type = "button";
    button.dataset.date = item.iso;
    if (mobileView.matches) button.setAttribute("aria-haspopup", "dialog");
    button.setAttribute("aria-pressed", String(selected.iso === item.iso));
    if (item.iso === today) button.setAttribute("aria-current", "date");
    const label = [number.format(item.day) + " " + months[item.month], civil.format(stamp(item.iso)), item.occasion];
    if (agenda.has(item.iso)) label.push("مجلس المأتم");
    button.setAttribute("aria-label", label.filter(Boolean).join("، "));
    button.append(node("b", number.format(item.day)), node("small", number.format(Number(item.iso.slice(-2)))));
    const marks = node("span", undefined, "marks");
    marks.setAttribute("aria-hidden", "true");
    if (item.occasion) marks.append(node("i", undefined, "dot occasion"));
    if (agenda.has(item.iso)) marks.append(node("i", undefined, "dot majlis"));
    button.append(marks);
    return button;
  }
  function renderSession(meeting) {
    const article = node("article", undefined, "session");
    const when = node("time", weekdays[stamp(meeting.date).getUTCDay()] + "، " + civil.format(stamp(meeting.date)) + " · " + clockText(meeting.time));
    when.dateTime = meeting.date + "T" + meeting.time + ":00+03:00";
    article.append(when, node("h4", meeting.title));
    if (meeting.speaker) article.append(node("p", meeting.speaker));
    if (meeting.venue) article.append(node("p", meeting.venue));
    const link = node("a", "عرض الإعلان على إنستغرام ↗");
    link.href = "https://www.instagram.com/matamalmarkh/p/" + encodeURIComponent(meeting.code) + "/";
    article.append(link);
    return article;
  }
  const first = pages[0][0];
  const last = pages.at(-1).at(-1);
  let selected = byDate.get(today) || (today < first.iso ? first : last);
  function show(day) {
    selected = day;
    const page = pages[day.month];
    const dateLabel = weekdays[day.weekday] + "، " + civil.format(stamp(day.iso));
    byId("month").value = String(day.month);
    byId("month-title").textContent = months[day.month] + " " + year;
    byId("previous").disabled = day.month === 0;
    byId("next").disabled = day.month === pages.length - 1;
    byId("civil-range").textContent = [...new Set([page[0], page.at(-1)].map(d => monthYear.format(stamp(d.iso))))].join(" – ");
    const blankCount = (page[0].weekday + 1) % 7;
    const blanks = Array.from({ length: blankCount }, () => node("span"));
    byId("days").replaceChildren(...blanks, ...page.map(item => makeDay(item, day)));
    byId("hero-number").textContent = number.format(day.day);
    byId("hero-month").textContent = months[day.month] + " " + year;
    byId("hero-civil").textContent = dateLabel;
    byId("selected-civil").textContent = dateLabel;
    byId("prayer-date").textContent = dateLabel + " · بتوقيت البحرين";
    renderDetails(day);
  }
  function renderDetails(day, prefix = "") {
    byId(prefix + "occasion").textContent = day.occasion || "لا توجد مناسبة دينية مدرجة لهذا اليوم.";
    const sessions = agenda.get(day.iso) || [];
    byId(prefix + "sessions").replaceChildren(...(sessions.length ? sessions.map(renderSession) : [node("p", "لا توجد مجالس معلنة لهذا اليوم في التقويم.", "empty")]));
    byId(prefix + "acts").replaceChildren(...dailyActs(day).map(text => node("li", text)));
    byId(prefix + "prayers").replaceChildren(...prayers.map((name, i) => {
      const entry = node("div");
      entry.append(node("dt", name), node("dd", clockText(day.clock.slice(4 * i, 4 * i + 4))));
      return entry;
    }));
  }
  months.forEach((name, i) => {
    const option = node("option", name);
    option.value = String(i);
    byId("month").append(option);
  });
  byId("month").addEventListener("change", event => show(pages[Number(event.target.value)][0]));
  byId("previous").addEventListener("click", () => show(pages[selected.month - 1][0]));
  byId("next").addEventListener("click", () => show(pages[selected.month + 1][0]));
  byId("today").disabled = !byDate.has(today);
  byId("today").addEventListener("click", () => show(byDate.get(today)));
  byId("days").addEventListener("click", event => {
    const button = event.target.closest("button[data-date]");
    if (!button) return;
    show(byDate.get(button.dataset.date));
    byId("days").querySelector('[aria-pressed="true"]').focus({ preventScroll: true });
    if (mobileView.matches) {
      byId("dialog-date").textContent = number.format(selected.day) + " " + months[selected.month] + " " + year;
      byId("dialog-civil").textContent = byId("hero-civil").textContent;
      renderDetails(selected, "dialog-");
      dayDialog.showModal();
      dayDialog.querySelector(".dialog-body").scrollTop = 0;
    }
  });
  dayDialog.addEventListener("click", event => {
    if (event.target === dayDialog) dayDialog.close();
  });
  mobileView.addEventListener("change", () => {
    if (!mobileView.matches && dayDialog.open) dayDialog.close();
    for (const button of byId("days").querySelectorAll("button")) {
      if (mobileView.matches) button.setAttribute("aria-haspopup", "dialog");
      else button.removeAttribute("aria-haspopup");
    }
  });
  if (!byDate.has(today)) {
    const coverage = byId("coverage");
    coverage.hidden = false;
    coverage.textContent = "هذه النسخة تغطي سنة " + year + "، من " + civil.format(stamp(first.iso)) + " إلى " + civil.format(stamp(last.iso)) + ".";
  }
  show(selected);
})();
