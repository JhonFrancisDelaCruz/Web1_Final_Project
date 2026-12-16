/* Topbar: date range picker, export, notifications */
(() => {
  "use strict";

  const toast = (message) => {
    if (typeof window.adiliToast === "function") {
      window.adiliToast(message);
      return;
    }
    let node = document.getElementById("adiliToast");
    if (!node) {
      node = document.createElement("div");
      node.id = "adiliToast";
      node.className = "adili-toast";
      node.setAttribute("role", "status");
      document.body.appendChild(node);
    }
    node.textContent = message;
    node.classList.add("is-visible");
    clearTimeout(node._t);
    node._t = setTimeout(() => node.classList.remove("is-visible"), 2800);
  };

  const fmt = (iso) => {
    if (!iso) return "";
    const d = new Date(iso + "T00:00:00");
    if (Number.isNaN(d.getTime())) return iso;
    return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  };

  // Date range widgets
  document.querySelectorAll("[data-date-range]").forEach((wrap) => {
    const btn = wrap.querySelector(".date-range__btn");
    const panel = wrap.querySelector(".date-range__panel");
    const label = wrap.querySelector("[data-date-label]");
    const from = wrap.querySelector("[data-date-from]");
    const to = wrap.querySelector("[data-date-to]");
    const apply = wrap.querySelector("[data-date-apply]");
    const cancel = wrap.querySelector("[data-date-cancel]");
    if (!btn || !panel) return;

    const close = () => {
      panel.hidden = true;
      btn.setAttribute("aria-expanded", "false");
    };
    const open = () => {
      // close other panels
      document.querySelectorAll(".date-range__panel").forEach((p) => { p.hidden = true; });
      document.querySelectorAll(".date-range__btn").forEach((b) => b.setAttribute("aria-expanded", "false"));
      document.querySelectorAll(".notif__panel").forEach((p) => { p.hidden = true; });
      panel.hidden = false;
      btn.setAttribute("aria-expanded", "true");
    };

    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      if (panel.hidden) open(); else close();
    });

    cancel?.addEventListener("click", close);

    apply?.addEventListener("click", () => {
      const a = from?.value;
      const b = to?.value;
      if (!a || !b) {
        toast("Please choose both dates.");
        return;
      }
      if (a > b) {
        toast("Start date must be before end date.");
        return;
      }
      if (label) label.textContent = fmt(a) + " - " + fmt(b);
      try {
        localStorage.setItem("adili.demo.dateRange", JSON.stringify({ from: a, to: b }));
      } catch (e) {}
      close();
      toast("Date range updated.");
      window.dispatchEvent(new CustomEvent("adili:daterange", { detail: { from: a, to: b } }));
    });
  });

  // Notifications
  document.querySelectorAll("[data-notif]").forEach((wrap) => {
    const btn = wrap.querySelector("[data-notif-btn]");
    const panel = wrap.querySelector(".notif__panel");
    if (!btn || !panel) return;

    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      const open = panel.hidden;
      document.querySelectorAll(".notif__panel, .date-range__panel").forEach((p) => { p.hidden = true; });
      document.querySelectorAll(".date-range__btn, [data-notif-btn]").forEach((b) => b.setAttribute("aria-expanded", "false"));
      if (open) {
        panel.hidden = false;
        btn.setAttribute("aria-expanded", "true");
      }
    });
  });

  // Close popovers on outside click / Escape
  document.addEventListener("click", () => {
    document.querySelectorAll(".date-range__panel, .notif__panel").forEach((p) => { p.hidden = true; });
    document.querySelectorAll(".date-range__btn, [data-notif-btn]").forEach((b) => b.setAttribute("aria-expanded", "false"));
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      document.querySelectorAll(".date-range__panel, .notif__panel").forEach((p) => { p.hidden = true; });
    }
  });
  document.querySelectorAll(".date-range__panel, .notif__panel").forEach((p) => {
    p.addEventListener("click", (e) => e.stopPropagation());
  });

  // Export buttons — download visible table as CSV when possible
  function tableToCSV(table) {
    const rows = [...table.querySelectorAll("tr")].filter((r) => !r.hidden);
    return rows.map((row) => {
      return [...row.querySelectorAll("th,td")].map((cell) => {
        const text = cell.innerText.replace(/\s+/g, " ").trim().replace(/"/g, '""');
        return `"${text}"`;
      }).join(",");
    }).join("\n");
  }

  document.querySelectorAll("[data-export], #exportBtn, #exportCustomers, button.btn").forEach((btn) => {
    const label = (btn.textContent || "").toLowerCase();
    const isExport = btn.hasAttribute("data-export") || btn.id === "exportBtn" || btn.id === "exportCustomers" || label.includes("export");
    if (!isExport) return;
    if (btn.dataset.boundExport === "1") return;
    btn.dataset.boundExport = "1";
    btn.addEventListener("click", () => {
      const table = document.querySelector(".table-scroll table, .table-card table, .orders-scroll table, table");
      const page = (document.querySelector(".topbar h1")?.textContent || "report").trim().toLowerCase().replace(/\s+/g, "-");
      if (table) {
        const csv = tableToCSV(table);
        const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = page + "-report.csv";
        document.body.appendChild(a);
        a.click();
        a.remove();
        URL.revokeObjectURL(url);
        toast("Report exported as CSV.");
      } else {
        toast("Report exported (no table data on this page).");
      }
    });
  });

  // Restore saved date range labels
  try {
    const saved = JSON.parse(localStorage.getItem("adili.demo.dateRange") || "null");
    if (saved?.from && saved?.to) {
      document.querySelectorAll("[data-date-range]").forEach((wrap) => {
        const from = wrap.querySelector("[data-date-from]");
        const to = wrap.querySelector("[data-date-to]");
        const label = wrap.querySelector("[data-date-label]");
        if (from) from.value = saved.from;
        if (to) to.value = saved.to;
        if (label) label.textContent = fmt(saved.from) + " - " + fmt(saved.to);
      });
    }
  } catch (e) {}
})();
