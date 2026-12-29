const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const money = (n) => "₹" + n.toLocaleString("en-IN");
const el = (tag, props = {}, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids); return n; };
// Storage can be blocked in some browsers, so every access is guarded.
const store = {
  get(area, key) { try { return window[area].getItem(key); } catch { return null; } },
  set(area, key, value) { try { window[area].setItem(key, value); } catch { /* ignore */ } }
};

/* Navigation */
const menuToggle = $("#menuToggle"), mainNav = $("#mainNav");
function setNav(open) {
  mainNav.classList.toggle("open", open);
  menuToggle.setAttribute("aria-expanded", String(open));
  menuToggle.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
  menuToggle.textContent = open ? "×" : "☰";
}
menuToggle.addEventListener("click", () => setNav(!mainNav.classList.contains("open")));
$$("a", mainNav).forEach((a) => a.addEventListener("click", () => setNav(false)));

/* Colour themes */
function setTheme(name) {
  if (!["berry", "pista", "cocoa"].includes(name)) name = "berry";
  document.body.dataset.theme = name;
  $$("[data-set-theme]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.setTheme === name)));
  store.set("localStorage", "jv-theme", name);
}
$$("[data-set-theme]").forEach((b) => b.addEventListener("click", () => setTheme(b.dataset.setTheme)));
setTheme(store.get("localStorage", "jv-theme"));

/* Catalogue, category filter and search */
let category = "all";
function renderProducts() {
  const q = $("#search").value.trim().toLowerCase();
  const list = PRODUCTS.filter((p) => (category === "all" || p.category === category) && (p.name + " " + p.description).toLowerCase().includes(q));
  $("#productGrid").replaceChildren(...list.map((p) => {
    const open = () => openProduct(p);
    const photo = el("button", { type: "button", onclick: open, ariaLabel: "View " + p.name }, el("img", { src: p.image, alt: p.name, loading: "lazy" }));
    return el("article", { className: "product-card" + (p.available ? "" : " unavailable") },
      el("div", { className: "product-photo" }, photo, el("span", { className: "product-label", textContent: p.available ? "Available" : "Sold out" })),
      el("div", { className: "product-info" }, el("div", {}, el("h3", { textContent: p.name }), el("p", { textContent: p.description }))),
      el("div", { className: "product-buy" },
        el("span", { className: "price", textContent: (p.sizes.length > 1 ? "from " : "") + money(p.sizes[0][1]) }),
        el("button", { type: "button", textContent: "View details", onclick: open })));
  }));
  $("#noResults").hidden = list.length > 0;
}
$$(".filter-btn").forEach((b) => b.addEventListener("click", () => {
  category = b.dataset.filter;
  $$(".filter-btn").forEach((x) => { x.classList.toggle("active", x === b); x.setAttribute("aria-pressed", String(x === b)); });
  renderProducts();
}));
$("#search").addEventListener("input", renderProducts);

/* Product details */
let current;
function openProduct(p) {
  current = p;
  $("#pForm").reset();
  Object.assign($("#pImage"), { src: p.image, alt: p.name });
  $("#pName").textContent = p.name;
  $("#pDesc").textContent = p.description;
  $("#pSize").replaceChildren(...p.sizes.map(([label, price], i) => new Option(`${label} - ${money(price)}`, i)));
  $("#pMessageWrap").hidden = !p.message;
  $("#pAdd").disabled = !p.available;
  $("#pAdd").textContent = p.available ? "Add to cart" : "Sold out";
  showPrice();
  $("#productDialog").showModal();
}
function showPrice() { $("#pPrice").textContent = money(current.sizes[$("#pSize").value][1] * (Number($("#pQty").value) || 0)); }
$("#pSize").addEventListener("change", showPrice);
$("#pQty").addEventListener("input", showPrice);

/* Cart: kept for this browser session */
const MAX = 20;
let cart = [];
try {
  cart = JSON.parse(store.get("sessionStorage", "jv-cart") || "[]").filter((i) => {
    const p = PRODUCTS.find((x) => x.id === i.id);
    return p && p.available && p.sizes[i.size] && Number.isInteger(i.qty) && i.qty > 0 && i.qty <= MAX;
  });
} catch { cart = []; }
const product = (i) => PRODUCTS.find((p) => p.id === i.id);
const unit = (i) => product(i).sizes[i.size][1];
const describe = (i) => `${product(i).name} (${product(i).sizes[i.size][0]}${i.message ? `, "${i.message}"` : ""})`;
const method = () => $("input[name=method]:checked").value;
function totals() {
  const sub = cart.reduce((s, i) => s + unit(i) * i.qty, 0);
  const del = cart.length && method() === "Delivery" ? CONFIG.deliveryCharge : 0;
  return { sub, del, total: sub + del };
}
function renderCart() {
  store.set("sessionStorage", "jv-cart", JSON.stringify(cart));
  $("#cartCount").textContent = cart.reduce((s, i) => s + i.qty, 0);
  $("#cartItems").replaceChildren(...(cart.length ? cart.map((i, n) => {
    const step = (d) => () => { i.qty += d; renderCart(); };
    return el("div", { className: "cart-row" },
      el("p", { textContent: `${describe(i)}, ${money(unit(i))} each` }),
      el("div", {},
        el("span", {},
          el("button", { type: "button", textContent: "−", ariaLabel: "Decrease quantity", disabled: i.qty <= 1, onclick: step(-1) }),
          ` ${i.qty} `,
          el("button", { type: "button", textContent: "+", ariaLabel: "Increase quantity", disabled: i.qty >= MAX, onclick: step(1) })),
        el("button", { type: "button", textContent: "Remove", onclick: () => { cart.splice(n, 1); renderCart(); } }),
        el("strong", { textContent: money(unit(i) * i.qty) })));
  }) : [el("p", { textContent: "Your cart is empty. Pick something from the menu." })]));
  const t = totals();
  $("#subtotal").textContent = money(t.sub);
  $("#delivery").textContent = money(t.del);
  $("#total").textContent = money(t.total);
  $("#cartFooter").hidden = !cart.length;
}
$("#pForm").addEventListener("submit", (e) => {
  e.preventDefault();
  if (!current.available) return;
  const item = { id: current.id, size: Number($("#pSize").value), qty: Number($("#pQty").value), message: current.message ? $("#pMessage").value.trim() : "" };
  const same = cart.find((i) => i.id === item.id && i.size === item.size && i.message === item.message);
  if (same) same.qty = Math.min(MAX, same.qty + item.qty); else cart.push(item);
  renderCart();
  $("#productDialog").close();
  toast("Added to cart");
  sprinkle();
});
$("#cartOpen").addEventListener("click", () => $("#cartDialog").showModal());
$$("input[name=method]").forEach((r) => r.addEventListener("change", renderCart));
$$("[data-close]").forEach((b) => b.addEventListener("click", () => b.closest("dialog").close()));

function toast(text) {
  const t = $("#toast");
  t.textContent = text;
  t.classList.add("show");
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => t.classList.remove("show"), 1800);
}
function sprinkle() {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const box = $("#cartOpen").getBoundingClientRect();
  for (let n = 0; n < 24; n++) {
    const s = el("i", { className: "sprinkle" });
    s.style.cssText = `left:${box.x + box.width / 2}px;top:${box.y + box.height / 2}px;background:${["#e0487a", "#f4b23c", "#8fae4a", "#6bb8d6"][n % 4]}`;
    document.body.append(s);
    s.animate([{ transform: "none", opacity: 1 }, { transform: `translate(${Math.random() * 160 - 80}px, ${Math.random() * 130 + 20}px) rotate(${Math.random() * 500}deg)`, opacity: 0 }], { duration: 900, easing: "ease-out" }).onfinish = () => s.remove();
  }
}

/* Dates: earliest selectable day, in the visitor's local time */
const minDate = new Date();
minDate.setDate(minDate.getDate() + CONFIG.leadDays);
const iso = `${minDate.getFullYear()}-${String(minDate.getMonth() + 1).padStart(2, "0")}-${String(minDate.getDate()).padStart(2, "0")}`;
$$("input[type=date]").forEach((d) => (d.min = iso));

/* Sending: opens WhatsApp if a number is set, otherwise shows a preview */
function send(form, title, lines) {
  const fields = [...new FormData(form)].filter(([, v]) => String(v).trim()).map(([k, v]) => `${k[0].toUpperCase() + k.slice(1)}: ${v}`);
  const text = [title, ...lines, ...fields].join("\n");
  const out = $(".result", form);
  if (CONFIG.whatsappNumber) {
    const url = `https://wa.me/${CONFIG.whatsappNumber}?text=${encodeURIComponent(text)}`;
    out.replaceChildren(el("p", { textContent: "One more step: open WhatsApp and press send. Attach any reference photo in the chat." }),
      el("a", { href: url, target: "_blank", rel: "noopener", textContent: "Open WhatsApp" }));
  } else {
    out.replaceChildren(el("strong", { textContent: "Preview only: nothing has been sent. Ordering is not open yet." }), el("pre", { textContent: text }));
  }
}
$("#checkoutForm").addEventListener("submit", (e) => {
  e.preventDefault();
  if (!cart.length) return;
  const t = totals();
  send(e.target, "JOVELYN order request", [...cart.map((i) => `${i.qty} x ${describe(i)} = ${money(unit(i) * i.qty)}`), `${method()} charge: ${money(t.del)}`, `Total: ${money(t.total)}`]);
});
$("#toCheckout").addEventListener("click", () => {
  const delivery = method() === "Delivery", t = totals();
  $$(".delivery-only").forEach((l) => {
    l.hidden = !delivery;
    const f = $("input, textarea", l);
    f.required = delivery;
    f.disabled = !delivery;
  });
  $("#summary").replaceChildren(...cart.map((i) => el("li", { textContent: `${i.qty} x ${describe(i)}: ${money(unit(i) * i.qty)}` })),
    el("li", {}, el("strong", { textContent: `${method()} total: ${money(t.total)}` })));
  $(".result", $("#checkoutForm")).replaceChildren();
  $("#cartDialog").close();
  $("#checkoutDialog").showModal();
});
$("select[name=Time]").replaceChildren(new Option("Choose a slot", ""), ...CONFIG.timeSlots.map((s) => new Option(s)));

$("#customForm").addEventListener("submit", (e) => { e.preventDefault(); send(e.target, "JOVELYN custom order enquiry", []); });
$("#contactForm").addEventListener("submit", (e) => { e.preventDefault(); send(e.target, "JOVELYN enquiry", []); });

$("#refImage").addEventListener("change", (e) => {
  const file = e.target.files[0], img = $("#refPreview");
  img.hidden = true;
  if (!file) return;
  if (!file.type.startsWith("image/") || file.size > 5 * 1024 * 1024) { e.target.value = ""; toast("Choose an image under 5 MB"); return; }
  img.src = URL.createObjectURL(file);
  img.hidden = false;
});

/* Business details from data.js */
if (CONFIG.email) $("#emailText").textContent = CONFIG.email;
if (CONFIG.phone) $("#phoneText").textContent = CONFIG.phone;
Object.entries(CONFIG.social).filter(([, url]) => url).forEach(([name, url]) => $("#socialLinks").append(el("a", { href: url, target: "_blank", rel: "noopener", textContent: name })));
if (CONFIG.whatsappNumber) Object.assign($("#whatsapp"), { href: `https://wa.me/${CONFIG.whatsappNumber}`, hidden: false });

$("#year").textContent = new Date().getFullYear();
renderProducts();
renderCart();
