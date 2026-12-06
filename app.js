/* ==========================================================================
   ExamReady — Live Inventory, Dashboard Telemetry & Interactive Startup UI
   ========================================================================== */

const INITIAL_PRODUCTS = [
  { id: "blue-pen", name: "Blue Pen", price: 10, stock: 45, maxStock: 50, slot: "Slot A1" },
  { id: "black-pen", name: "Black Pen", price: 10, stock: 20, maxStock: 40, slot: "Slot A2" },
  { id: "pencil", name: "Pencil", price: 5, stock: 30, maxStock: 40, slot: "Slot A3" },
  { id: "eraser", name: "Eraser", price: 5, stock: 25, maxStock: 40, slot: "Slot B1" },
  { id: "ruler", name: "Ruler", price: 20, stock: 12, maxStock: 25, slot: "Slot B2" },
  { id: "calculator", name: "Calculator", price: 150, stock: 3, maxStock: 15, slot: "Slot B3" },
  { id: "exam-sheets", name: "Exam Sheets", price: 2, stock: 120, maxStock: 150, slot: "Slot C1" },
  { id: "sharpener", name: "Sharpener", price: 5, stock: 18, maxStock: 30, slot: "Slot C2" },
  { id: "red-pen", name: "Red Pen", price: 10, stock: 0, maxStock: 40, slot: "Slot C3" }
];

const INITIAL_UPDATES = [
  { time: "10:30 AM", text: "Live inventory synced from Machine #ER-01 (JECRC University, Jaipur)." },
  { time: "10:22 AM", text: "1x Calculator dispensed via Google Pay — Low Stock alert triggered (3 left)." },
  { time: "10:08 AM", text: "2x Blue Pen dispensed via PhonePe at Examination Hall Corridor." },
  { time: "09:45 AM", text: "Red Pen tray reached 0 units — scheduled for afternoon refill." }
];

let products = INITIAL_PRODUCTS.map((p) => ({ ...p }));
let updates = INITIAL_UPDATES.map((u) => ({ ...u }));
let currentFilter = "all";
let searchQuery = "";
let adminViewMode = "key"; // "key" shows Blue Pen, Calculator, Red Pen; "all" shows all 9
let activeModalProductId = null;

/* --------------------------------------------------------------------------
   Custom Crisp SVG Product Illustrations
   -------------------------------------------------------------------------- */
function getProductSvg(id) {
  switch (id) {
    case "blue-pen":
      return `<svg class="product-svg-art" viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
        <g transform="rotate(-32 60 60)">
          <rect x="49" y="18" width="22" height="72" rx="6" fill="#2563EB"/>
          <rect x="49" y="58" width="22" height="22" fill="#1D4ED8"/>
          <rect x="53" y="22" width="5" height="62" rx="2.5" fill="#60A5FA" opacity="0.6"/>
          <path d="M49 90 L60 110 L71 90 Z" fill="#E2E8F0"/>
          <path d="M57 104 L60 110 L63 104 Z" fill="#1E3A8A"/>
          <rect x="55" y="10" width="10" height="10" rx="3" fill="#0B1F3A"/>
          <rect x="70" y="24" width="4" height="28" rx="2" fill="#93C5FD"/>
        </g>
      </svg>`;
    case "black-pen":
      return `<svg class="product-svg-art" viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
        <g transform="rotate(-32 60 60)">
          <rect x="49" y="18" width="22" height="72" rx="6" fill="#0F172A"/>
          <rect x="49" y="58" width="22" height="22" fill="#334155"/>
          <rect x="53" y="22" width="5" height="62" rx="2.5" fill="#64748B" opacity="0.45"/>
          <path d="M49 90 L60 110 L71 90 Z" fill="#CBD5E1"/>
          <path d="M57 104 L60 110 L63 104 Z" fill="#020617"/>
          <rect x="55" y="10" width="10" height="10" rx="3" fill="#2563EB"/>
          <rect x="70" y="24" width="4" height="28" rx="2" fill="#94A3B8"/>
        </g>
      </svg>`;
    case "red-pen":
      return `<svg class="product-svg-art" viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
        <g transform="rotate(-32 60 60)">
          <rect x="49" y="18" width="22" height="72" rx="6" fill="#DC2626"/>
          <rect x="49" y="58" width="22" height="22" fill="#991B1B"/>
          <rect x="53" y="22" width="5" height="62" rx="2.5" fill="#FCA5A5" opacity="0.5"/>
          <path d="M49 90 L60 110 L71 90 Z" fill="#E2E8F0"/>
          <path d="M57 104 L60 110 L63 104 Z" fill="#7F1D1D"/>
          <rect x="55" y="10" width="10" height="10" rx="3" fill="#0B1F3A"/>
          <rect x="70" y="24" width="4" height="28" rx="2" fill="#FECACA"/>
        </g>
      </svg>`;
    case "pencil":
      return `<svg class="product-svg-art" viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
        <g transform="rotate(-32 60 60)">
          <rect x="50" y="24" width="20" height="64" fill="#F59E0B"/>
          <rect x="56" y="24" width="8" height="64" fill="#FBBF24"/>
          <rect x="50" y="14" width="20" height="10" rx="3" fill="#FB7185"/>
          <rect x="50" y="21" width="20" height="5" fill="#94A3B8"/>
          <path d="M50 88 L60 108 L70 88 Z" fill="#FDE68A"/>
          <path d="M57 102 L60 108 L63 102 Z" fill="#1E293B"/>
        </g>
      </svg>`;
    case "eraser":
      return `<svg class="product-svg-art" viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
        <g transform="rotate(-18 60 60)">
          <rect x="24" y="40" width="72" height="40" rx="8" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="2"/>
          <rect x="24" y="40" width="38" height="40" rx="8" fill="#2563EB"/>
          <rect x="46" y="40" width="16" height="40" fill="#1D4ED8"/>
          <text x="31" y="64" fill="#FFFFFF" font-size="10" font-family="sans-serif" font-weight="700">DUST</text>
        </g>
      </svg>`;
    case "ruler":
      return `<svg class="product-svg-art" viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
        <g transform="rotate(-28 60 60)">
          <rect x="14" y="46" width="92" height="28" rx="4" fill="#DBEAFE" stroke="#2563EB" stroke-width="2.5"/>
          <line x1="24" y1="46" x2="24" y2="57" stroke="#0B1F3A" stroke-width="2"/>
          <line x1="34" y1="46" x2="34" y2="53" stroke="#0B1F3A" stroke-width="2"/>
          <line x1="44" y1="46" x2="44" y2="57" stroke="#0B1F3A" stroke-width="2"/>
          <line x1="54" y1="46" x2="54" y2="53" stroke="#0B1F3A" stroke-width="2"/>
          <line x1="64" y1="46" x2="64" y2="57" stroke="#0B1F3A" stroke-width="2"/>
          <line x1="74" y1="46" x2="74" y2="53" stroke="#0B1F3A" stroke-width="2"/>
          <line x1="84" y1="46" x2="84" y2="57" stroke="#0B1F3A" stroke-width="2"/>
          <line x1="94" y1="46" x2="94" y2="53" stroke="#0B1F3A" stroke-width="2"/>
        </g>
      </svg>`;
    case "calculator":
      return `<svg class="product-svg-art" viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect x="28" y="14" width="64" height="92" rx="10" fill="#0B1F3A" stroke="#3B82F6" stroke-width="2"/>
        <rect x="36" y="23" width="48" height="22" rx="4" fill="#DBEAFE"/>
        <text x="58" y="38" fill="#0B1F3A" font-size="11" font-family="monospace" font-weight="700">98.5</text>
        <rect x="36" y="54" width="10" height="9" rx="2" fill="#3B82F6"/>
        <rect x="50" y="54" width="10" height="9" rx="2" fill="#3B82F6"/>
        <rect x="64" y="54" width="10" height="9" rx="2" fill="#3B82F6"/>
        <rect x="76" y="54" width="8" height="9" rx="2" fill="#F59E0B"/>
        <rect x="36" y="68" width="10" height="9" rx="2" fill="#64748B"/>
        <rect x="50" y="68" width="10" height="9" rx="2" fill="#64748B"/>
        <rect x="64" y="68" width="10" height="9" rx="2" fill="#64748B"/>
        <rect x="76" y="68" width="8" height="9" rx="2" fill="#3B82F6"/>
        <rect x="36" y="82" width="10" height="9" rx="2" fill="#64748B"/>
        <rect x="50" y="82" width="10" height="9" rx="2" fill="#64748B"/>
        <rect x="64" y="82" width="20" height="9" rx="2" fill="#10B981"/>
      </svg>`;
    case "exam-sheets":
      return `<svg class="product-svg-art" viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect x="34" y="22" width="58" height="78" rx="5" fill="#CBD5E1"/>
        <rect x="28" y="16" width="58" height="78" rx="5" fill="#FFFFFF" stroke="#2563EB" stroke-width="2"/>
        <line x1="40" y1="16" x2="40" y2="94" stroke="#FCA5A5" stroke-width="1.5"/>
        <line x1="34" y1="32" x2="78" y2="32" stroke="#93C5FD" stroke-width="1.5"/>
        <line x1="34" y1="44" x2="78" y2="44" stroke="#CBD5E1" stroke-width="1.5"/>
        <line x1="34" y1="56" x2="78" y2="56" stroke="#CBD5E1" stroke-width="1.5"/>
        <line x1="34" y1="68" x2="78" y2="68" stroke="#CBD5E1" stroke-width="1.5"/>
        <line x1="34" y1="80" x2="68" y2="80" stroke="#CBD5E1" stroke-width="1.5"/>
      </svg>`;
    case "sharpener":
      return `<svg class="product-svg-art" viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M34 32 C34 26 38 22 44 22 H76 C82 22 86 26 86 32 L82 88 C82 94 78 98 72 98 H48 C42 98 38 94 38 88 Z" fill="#2563EB"/>
        <rect x="49" y="34" width="22" height="50" rx="3" fill="#E2E8F0"/>
        <line x1="60" y1="34" x2="60" y2="84" stroke="#0B1F3A" stroke-width="2"/>
        <circle cx="60" cy="59" r="5" fill="#0B1F3A"/>
      </svg>`;
    default:
      return "";
  }
}

/* --------------------------------------------------------------------------
   Status Derivation Helpers
   -------------------------------------------------------------------------- */
function getStockMeta(stock) {
  if (stock === 0) {
    return {
      key: "out_of_stock",
      label: "Out of Stock",
      adminLabel: "Out of Stock",
      badgeClass: "status-out-of-stock",
      fillClass: "fill-red",
      dotClass: "dot-red",
      barColor: "#ef4444"
    };
  }
  if (stock <= 5) {
    return {
      key: "low_stock",
      label: "Low Stock",
      adminLabel: "Refill Soon",
      badgeClass: "status-low-stock",
      fillClass: "fill-yellow",
      dotClass: "dot-yellow",
      barColor: "#f59e0b"
    };
  }
  return {
    key: "in_stock",
    label: "In Stock",
    adminLabel: "Healthy Stock",
    badgeClass: "status-in-stock",
    fillClass: "fill-green",
    dotClass: "dot-green",
    barColor: "#10b981"
  };
}

function getCurrentTimeLabel() {
  const now = new Date();
  return now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

/* --------------------------------------------------------------------------
   Render Functions
   -------------------------------------------------------------------------- */
function renderProducts() {
  const grid = document.getElementById("productsGrid");
  if (!grid) return;

  const filtered = products.filter((item) => {
    const meta = getStockMeta(item.stock);
    const matchesFilter = currentFilter === "all" || meta.key === currentFilter;
    const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase().trim());
    return matchesFilter && matchesSearch;
  });

  if (filtered.length === 0) {
    grid.innerHTML = `<div style="grid-column: 1 / -1; text-align:center; padding: 48px 20px; background:#f8fafc; border-radius:16px; border:1px dashed #cbd5e1; color:#475569;">
      No stationery items match your current filter or search query.
    </div>`;
    return;
  }

  grid.innerHTML = filtered
    .map((item) => {
      const meta = getStockMeta(item.stock);
      const pct = Math.min(100, Math.round((item.stock / item.maxStock) * 100));
      const isOut = item.stock === 0;

      return `
        <article class="product-card">
          <div class="product-stage">
            <span class="product-slot-tag">${item.slot}</span>
            <span class="status-badge ${meta.badgeClass}">
              <span class="dot ${meta.dotClass}"></span>
              ${meta.label}
            </span>
            ${getProductSvg(item.id)}
          </div>
          <div class="product-body">
            <div class="product-head">
              <h3 class="product-name">${item.name}</h3>
              <span class="product-price">₹${item.price}</span>
            </div>
            <div class="product-stock-meta">
              <span>Stock Quantity</span>
              <strong>${item.stock} units</strong>
            </div>
            <div class="stock-track">
              <div class="stock-fill ${meta.fillClass}" style="width: ${pct}%"></div>
            </div>
            <button
              class="product-buy-btn"
              data-buy-id="${item.id}"
              ${isOut ? "disabled" : ""}
            >
              ${isOut ? "Currently Out of Stock" : `Buy via UPI • ₹${item.price}`}
            </button>
          </div>
        </article>
      `;
    })
    .join("");

  grid.querySelectorAll("[data-buy-id]").forEach((btn) => {
    btn.addEventListener("click", () => openBuyModal(btn.getAttribute("data-buy-id")));
  });
}

function renderDashboard() {
  const total = products.length;
  const available = products.filter((p) => getStockMeta(p.stock).key === "in_stock").length;
  const low = products.filter((p) => getStockMeta(p.stock).key === "low_stock").length;
  const out = products.filter((p) => getStockMeta(p.stock).key === "out_of_stock").length;
  const totalUnits = products.reduce((acc, p) => acc + p.stock, 0);

  // Filter badge counts & Hero live metric
  document.getElementById("filterCountAll").textContent = total;
  document.getElementById("filterCountIn").textContent = available;
  document.getElementById("filterCountLow").textContent = low;
  document.getElementById("filterCountOut").textContent = out;
  document.getElementById("heroAvailableCount").textContent = `${available} / ${total}`;

  // Dashboard KPI cards
  document.getElementById("kpiTotalProducts").textContent = total;
  document.getElementById("kpiAvailableProducts").textContent = available;
  document.getElementById("kpiLowStock").textContent = low;
  document.getElementById("kpiOutOfStock").textContent = out;
  document.getElementById("totalUnitsChip").textContent = `${totalUnits} Total Units`;
  document.getElementById("adminTotalUnits").textContent = totalUnits;

  // Stock Overview Chart
  const chartContainer = document.getElementById("stockBarChart");
  const maxForScale = Math.max(...products.map((p) => p.stock), 120);
  chartContainer.innerHTML = products
    .map((p) => {
      const meta = getStockMeta(p.stock);
      const widthPct = p.stock === 0 ? 2 : Math.max(6, Math.round((p.stock / maxForScale) * 100));
      return `
        <div class="chart-row">
          <span class="chart-label" title="${p.name}">${p.name}</span>
          <div class="chart-bar-bg">
            <div class="chart-bar-fill" style="width:${widthPct}%; background:${meta.barColor}"></div>
          </div>
          <span class="chart-val">${p.stock}</span>
        </div>
      `;
    })
    .join("");

  // Mini Inventory Cards (Tray Map)
  const miniGrid = document.getElementById("dashInventoryCards");
  miniGrid.innerHTML = products
    .map((p) => {
      const meta = getStockMeta(p.stock);
      return `
        <div class="mini-inv-card">
          <div class="mini-inv-top">
            <span>${p.slot}</span>
            <span>₹${p.price}</span>
          </div>
          <div class="mini-inv-name">${p.name}</div>
          <div class="mini-inv-bottom">
            <span>${p.stock} left</span>
            <span class="dot ${meta.dotClass}" title="${meta.label}"></span>
          </div>
        </div>
      `;
    })
    .join("");

  // Low Stock & Out of Stock Alerts
  const alertItems = products.filter((p) => p.stock <= 5);
  document.getElementById("alertCountBadge").textContent = `${alertItems.length} Alert${alertItems.length === 1 ? "" : "s"}`;

  const alertsList = document.getElementById("lowStockAlertsList");
  if (alertItems.length === 0) {
    alertsList.innerHTML = `
      <div class="alert-item alert-ok">
        <div>
          <div class="alert-title">All Trays Healthy</div>
          <div class="alert-sub">Every stationery coil has sufficient stock.</div>
        </div>
        <strong>OK</strong>
      </div>`;
  } else {
    alertsList.innerHTML = alertItems
      .map((p) => {
        const isOut = p.stock === 0;
        return `
          <div class="alert-item ${isOut ? "alert-red" : "alert-yellow"}">
            <div>
              <div class="alert-title">${p.name} (${p.slot})</div>
              <div class="alert-sub">${isOut ? "Out of stock — immediate refill needed" : `Only ${p.stock} unit${p.stock === 1 ? "" : "s"} left — refill soon`}</div>
            </div>
            <strong>${isOut ? "0 left" : `${p.stock} left`}</strong>
          </div>
        `;
      })
      .join("");
  }

  // Recent Updates
  const updatesList = document.getElementById("recentUpdatesList");
  updatesList.innerHTML = updates
    .slice(0, 4)
    .map(
      (u) => `
      <li class="update-item">
        <span class="update-dot"></span>
        <div><span class="update-time">${u.time}</span>${u.text}</div>
      </li>
    `
    )
    .join("");

  renderAdminTable();
}

function renderAdminTable() {
  const tbody = document.getElementById("adminTableBody");
  if (!tbody) return;

  const targetIds = ["blue-pen", "calculator", "red-pen"];
  const rows = adminViewMode === "key" ? products.filter((p) => targetIds.includes(p.id)) : products;

  tbody.innerHTML = rows
    .map((p) => {
      const meta = getStockMeta(p.stock);
      return `
        <tr>
          <td><strong>${p.name}</strong></td>
          <td><strong>${p.stock}</strong></td>
          <td>
            <span class="status-badge ${meta.badgeClass}">
              <span class="dot ${meta.dotClass}"></span>
              ${meta.adminLabel}
            </span>
          </td>
          <td>
            <div class="admin-action-btns">
              <button class="mini-btn" data-dispense="${p.id}" ${p.stock === 0 ? "disabled" : ""}>-1 Buy</button>
              <button class="mini-btn refill" data-refill="${p.id}">+5 Refill</button>
            </div>
          </td>
        </tr>
      `;
    })
    .join("");

  tbody.querySelectorAll("[data-dispense]").forEach((btn) => {
    btn.addEventListener("click", () => adjustStock(btn.getAttribute("data-dispense"), -1, "Dispensed 1x"));
  });

  tbody.querySelectorAll("[data-refill]").forEach((btn) => {
    btn.addEventListener("click", () => adjustStock(btn.getAttribute("data-refill"), 5, "Restocked +5"));
  });
}

/* --------------------------------------------------------------------------
   Interactive Actions & Modal
   -------------------------------------------------------------------------- */
function adjustStock(productId, delta, actionLabel) {
  const item = products.find((p) => p.id === productId);
  if (!item) return;

  const nextStock = Math.max(0, Math.min(item.maxStock, item.stock + delta));
  if (nextStock === item.stock && delta < 0) return;

  item.stock = nextStock;
  const timeStr = getCurrentTimeLabel();
  document.getElementById("dashLastUpdated").textContent = timeStr;
  document.getElementById("machineLastUpdated").textContent = timeStr;

  updates.unshift({
    time: timeStr,
    text: `${actionLabel} ${item.name} (${item.stock} remaining in ${item.slot}).`
  });

  renderProducts();
  renderDashboard();
  showToast(`${item.name} updated: ${item.stock} units in ${item.slot}`);
}

function openBuyModal(productId) {
  const item = products.find((p) => p.id === productId);
  if (!item || item.stock === 0) return;

  activeModalProductId = productId;
  document.getElementById("modalSlot").textContent = item.slot;
  document.getElementById("modalTitle").textContent = item.name;
  document.getElementById("modalPrice").textContent = `₹${item.price}`;
  document.getElementById("modalStock").textContent = `${item.stock} units`;

  const modal = document.getElementById("buyModal");
  modal.classList.add("open");
  modal.setAttribute("aria-hidden", "false");
}

function closeBuyModal() {
  const modal = document.getElementById("buyModal");
  modal.classList.remove("open");
  modal.setAttribute("aria-hidden", "true");
  activeModalProductId = null;
}

function showToast(message) {
  const toast = document.getElementById("toastNotification");
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(showToast._timer);
  showToast._timer = setTimeout(() => {
    toast.classList.remove("show");
  }, 3200);
}

/* --------------------------------------------------------------------------
   Event Listeners & Initialization
   -------------------------------------------------------------------------- */
document.addEventListener("DOMContentLoaded", () => {
  renderProducts();
  renderDashboard();

  // Filter buttons
  document.querySelectorAll(".filter-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".filter-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      currentFilter = btn.getAttribute("data-filter");
      renderProducts();
    });
  });

  // Search box
  document.getElementById("productSearch").addEventListener("input", (e) => {
    searchQuery = e.target.value;
    renderProducts();
  });

  // Admin view toggle
  const keyBtn = document.getElementById("adminViewKeyBtn");
  const allBtn = document.getElementById("adminViewAllBtn");
  keyBtn.addEventListener("click", () => {
    adminViewMode = "key";
    keyBtn.classList.add("active");
    allBtn.classList.remove("active");
    renderAdminTable();
  });
  allBtn.addEventListener("click", () => {
    adminViewMode = "all";
    allBtn.classList.add("active");
    keyBtn.classList.remove("active");
    renderAdminTable();
  });

  // Reset Snapshot button
  document.getElementById("resetDemoBtn").addEventListener("click", () => {
    products = INITIAL_PRODUCTS.map((p) => ({ ...p }));
    updates = INITIAL_UPDATES.map((u) => ({ ...u }));
    document.getElementById("dashLastUpdated").textContent = "10:30 AM";
    document.getElementById("machineLastUpdated").textContent = "10:30 AM";
    renderProducts();
    renderDashboard();
    showToast("Restored official 10:30 AM live inventory snapshot.");
  });

  // Modal controls
  document.getElementById("closeBuyModal").addEventListener("click", closeBuyModal);
  document.getElementById("buyModal").addEventListener("click", (e) => {
    if (e.target.id === "buyModal") closeBuyModal();
  });
  document.getElementById("confirmPurchaseBtn").addEventListener("click", () => {
    if (!activeModalProductId) return;
    const item = products.find((p) => p.id === activeModalProductId);
    adjustStock(activeModalProductId, -1, "UPI Purchase: 1x");
    closeBuyModal();
    if (item) {
      showToast(`UPI Payment Successful! Please collect your ${item.name} from ${item.slot}.`);
    }
  });

  // Contact form submission
  document.getElementById("contactForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const name = document.getElementById("cName").value.trim();
    const org = document.getElementById("cOrg").value.trim();
    const feedback = document.getElementById("contactFeedback");
    feedback.textContent = `Thank you, ${name}! Our Jaipur campus team will contact ${org} shortly via examready@gmail.com.`;
    e.target.reset();
    showToast("Campus inquiry submitted successfully!");
  });

  // Mobile menu toggle
  const menuBtn = document.getElementById("mobileMenuBtn");
  const navLinks = document.getElementById("navLinks");
  menuBtn.addEventListener("click", () => {
    const isOpen = navLinks.classList.toggle("open");
    menuBtn.setAttribute("aria-expanded", String(isOpen));
  });
  navLinks.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      navLinks.classList.remove("open");
      menuBtn.setAttribute("aria-expanded", "false");
    });
  });

  // Header scroll shadow & active nav link tracking
  const header = document.getElementById("siteHeader");
  const navAnchors = Array.from(document.querySelectorAll(".nav-link"));
  const sections = navAnchors
    .map((a) => document.querySelector(a.getAttribute("href")))
    .filter(Boolean);

  window.addEventListener(
    "scroll",
    () => {
      header.classList.toggle("scrolled", window.scrollY > 12);
      const scrollPos = window.scrollY + 130;
      let currentSectionId = "home";
      sections.forEach((sec) => {
        if (sec.offsetTop <= scrollPos) {
          currentSectionId = sec.id;
        }
      });
      navAnchors.forEach((a) => {
        a.classList.toggle("active", a.getAttribute("href") === `#${currentSectionId}`);
      });
    },
    { passive: true }
  );

  // Scroll Reveal Observer
  const revealEls = document.querySelectorAll(".reveal");
  // Ensure above-the-fold hero elements are immediately visible
  document.querySelectorAll(".hero-section .reveal").forEach((el) => el.classList.add("visible"));
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: "0px 0px -30px 0px" }
    );
    revealEls.forEach((el) => observer.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("visible"));
  }
});
