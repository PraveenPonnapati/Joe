/* Lively extras. Everything that moves by itself is switched off for reduced motion. */
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const rand = (a, b) => a + Math.random() * (b - a);

/* News strip: two identical copies make a seamless loop */
const newsRow = (hidden) => el("ul", { ariaHidden: String(hidden) }, ...NEWS.map((text) => el("li", { textContent: text })));
$("#tickerTrack").append(newsRow(false), newsRow(true));
$("#tickerPause").addEventListener("click", (e) => {
  const paused = $(".ticker").classList.toggle("paused");
  e.currentTarget.textContent = paused ? "▶" : "⏸";
  e.currentTarget.setAttribute("aria-pressed", String(paused));
  e.currentTarget.setAttribute("aria-label", paused ? "Play news" : "Pause news");
});

/* A burst of bits from any point */
function burst(x, y, count = 8, spread = 60, bits = ["✨", "🍬", "💗", "⭐"]) {
  if (calm) return;
  for (let i = 0; i < count; i++) {
    const s = el("span", { className: "bit", textContent: bits[i % bits.length], ariaHidden: "true" });
    s.style.left = x + "px";
    s.style.top = y + "px";
    document.body.append(s);
    s.animate([{ transform: "translate(-50%,-50%) scale(.4)", opacity: 1 }, { transform: `translate(${rand(-spread, spread)}px, ${rand(-spread, spread)}px) rotate(${rand(-180, 180)}deg)`, opacity: 0 }], { duration: rand(500, 900), easing: "ease-out" }).onfinish = () => s.remove();
  }
}
document.addEventListener("pointerdown", (e) => {
  if (!e.target.closest("input, textarea, select, label, dialog")) burst(e.clientX, e.clientY, 5, 40);
});

/* Greeting that follows the visitor's clock */
const hour = new Date().getHours();
$("#shop h1").textContent = `${hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening"}, it smells like cake`;

/* Twinkling lights, oven steam and a delivery scooter */
$("#shop").append(el("div", { className: "lights", ariaHidden: "true" }, ...Array.from({ length: 18 }, () => el("i"))));
$('.thing[href="#design"]').append(el("div", { className: "steam", ariaHidden: "true" }, el("i"), el("i"), el("i")));
$(".counter").after(el("div", { className: "road" },
  el("a", { className: "rider", href: "#deliver" },
    el("span", { className: "bike", ariaHidden: "true" }, el("em", { textContent: "🛵" }), el("b", { textContent: "🎂" })),
    el("small", { textContent: "Click me to add delivery details" }))));

/* Balloons to pop */
["var(--rose)", "var(--pop)", "#7ba6e0"].forEach((colour, i) => {
  const balloon = el("button", { type: "button", className: "balloon b" + i, ariaLabel: "Pop balloon" });
  balloon.style.setProperty("--c", colour);
  balloon.addEventListener("click", () => {
    const r = balloon.getBoundingClientRect();
    burst(r.x + r.width / 2, r.y + r.height / 3, 18, 110, ["🎉", "✨", "🍭", "🎊"]);
    balloon.style.visibility = "hidden";
    setTimeout(() => (balloon.style.visibility = ""), 5000);
  });
  $("#shop").append(balloon);
});

/* Treats drifting across every room */
if (!calm) {
  const sky = el("div", { className: "sky", ariaHidden: "true" });
  ["🧁", "🍪", "🍓", "🍫", "🍩", "🍒", "🧁", "🍪", "🍓", "🍰"].forEach((icon, i) => {
    const s = el("span", { textContent: icon });
    s.style.cssText = `left:${i * 10 + rand(0, 6)}%;font-size:${rand(16, 30)}px;animation-duration:${rand(14, 26)}s;animation-delay:-${rand(0, 26)}s`;
    sky.append(s);
  });
  $("#stage").append(sky);
}

/* The cake goes into the oven before the order form appears */
$("#cakeForm").addEventListener("submit", () => {
  if (calm) return;
  const oven = el("div", { className: "baking", role: "status" }, el("div", { textContent: "🎂" }), el("p", { textContent: "Into the magic oven..." }), el("i"));
  $("#stage").append(oven);
  setTimeout(() => { oven.remove(); burst(innerWidth / 2, innerHeight / 2, 24, 160); }, 1600);
});

/* Cherry hunt: one hides in each room */
const rooms = screens.filter((s) => s.id !== "deliver");
let found = [];
try { found = JSON.parse(store.get("sessionStorage", "jv-cherries") || "[]").filter((id) => rooms.some((s) => s.id === id)); } catch { found = []; }
const score = el("div", { className: "score", role: "status" });
$("#stage").append(score);
const showScore = () => (score.textContent = `🍒 ${found.length} of ${rooms.length}`);
rooms.forEach((screen) => {
  if (found.includes(screen.id)) return;
  const cherry = el("button", { type: "button", className: "cherry at-" + screen.id, textContent: "🍒", ariaLabel: "Hidden cherry" });
  cherry.addEventListener("click", () => {
    const r = cherry.getBoundingClientRect();
    burst(r.x + r.width / 2, r.y + r.height / 2, 14, 90);
    cherry.remove();
    found.push(screen.id);
    store.set("sessionStorage", "jv-cherries", JSON.stringify(found));
    showScore();
    if (found.length < rooms.length) return toast(`Cherry found! ${rooms.length - found.length} to go`);
    toast("You found every cherry. Sweet work!");
    for (let i = 0; i < 6; i++) setTimeout(() => burst(rand(0.1, 0.9) * innerWidth, rand(0.2, 0.7) * innerHeight, 22, 140, ["🍒", "🎉", "🎊", "✨"]), i * 250);
  });
  screen.append(cherry);
});
showScore();

/* Live background */
$$(".live-bg i").forEach((layer, i) => { if (BACKGROUNDS[i]) layer.style.backgroundImage = `url("${BACKGROUNDS[i]}")`; });

/* Delivery details: remembered for this visit and copied into checkout */
const deliveryForm = $("#deliveryForm");
deliveryForm.elements.Slot.replaceChildren(new Option("Choose a slot", ""), ...CONFIG.timeSlots.map((t) => new Option(t)));
let delivery = null;
try { delivery = JSON.parse(store.get("sessionStorage", "jv-delivery") || "null"); } catch { delivery = null; }
if (delivery) Object.entries(delivery).forEach(([k, v]) => { if (deliveryForm.elements[k]) deliveryForm.elements[k].value = v; });
const chooseDelivery = () => { $("input[name=method][value=Delivery]").checked = true; renderCart(); };
if (delivery) chooseDelivery();
deliveryForm.addEventListener("submit", (e) => {
  e.preventDefault();
  delivery = Object.fromEntries(new FormData(deliveryForm));
  store.set("sessionStorage", "jv-delivery", JSON.stringify(delivery));
  chooseDelivery();
  $(".result", deliveryForm).replaceChildren(el("p", { textContent: "Delivery details saved." }), el("a", { href: "#menu", textContent: "Choose your treats" }));
  toast("Delivery details saved");
});
$("#toCheckout").addEventListener("click", () => {
  if (!delivery || method() !== "Delivery") return;
  const f = $("#checkoutForm").elements;
  f.Name.value = delivery.Name;
  f.Mobile.value = delivery.Mobile;
  f.Address.value = delivery.Address + (delivery.Landmark ? `, near ${delivery.Landmark}` : "");
  f.PIN.value = delivery.PIN;
  f.Date.value = delivery.Date;
  f.Time.value = delivery.Slot;
  f.Notes.value = delivery.Instructions;
});
