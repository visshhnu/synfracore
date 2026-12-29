// The practice app (QA & Test Automation workbook, PREP16): a tiny shop to
// test against. Node.js 22 or newer, no dependencies, in-memory data, all of
// it synthetic. Run: node server.mjs   (PORT=3300 by default; 127.0.0.1 only)
//
// Pages: /login, /products, /cart. JSON API: /api/login, /api/products,
// /api/products/:id, /api/orders, /api/health, /api/test/reset.
// The contract is in README.md. Two bugs are planted on purpose, and the
// products page has a flaky mode (?flaky=1&seed=N) and one accessibility
// issue: finding them is the point of the workbook.
import { createServer } from "node:http";
import { countLabel, flakyDelay, orderTotal, validateQty } from "./pricing.mjs";

const PORT = Number(process.env.PORT ?? 3300);

const USERS = [
  { id: "u1", email: "asha.r@example.com", password: "practice-pass-1" },
  { id: "u2", email: "ben.k@example.com", password: "practice-pass-2" },
];
const PRODUCTS = [
  { id: "p01", name: "Blue Notebook", category: "stationery", price: 120, stock: 40 },
  { id: "p02", name: "Gel Pen Set", category: "stationery", price: 249, stock: 25 },
  { id: "p03", name: "Desk Lamp", category: "home", price: 1499, stock: 8 },
  { id: "p04", name: "Water Bottle", category: "home", price: 399, stock: 30 },
  { id: "p05", name: "Puzzle Cube", category: "games", price: 299, stock: 15 },
  { id: "p06", name: "Card Game", category: "games", price: 450, stock: 12 },
  { id: "p07", name: "Sticky Notes", category: "stationery", price: 80, stock: 60 },
  { id: "p08", name: "Wall Clock", category: "home", price: 899, stock: 5 },
  { id: "p09", name: "Chess Set", category: "games", price: 1250, stock: 6 },
  { id: "p10", name: "Marker Pack", category: "stationery", price: 199, stock: 20 },
  { id: "p11", name: "Cushion Cover", category: "home", price: 349, stock: 18 },
  { id: "p12", name: "Jigsaw 500", category: "games", price: 599, stock: 9 },
];
const SORTS = { name: (a, b) => a.name.localeCompare(b.name), price_asc: (a, b) => a.price - b.price || a.name.localeCompare(b.name), price_desc: (a, b) => b.price - a.price || a.name.localeCompare(b.name) };

let state;
function reset() {
  state = { sessions: new Map(), orders: [], keys: new Map(), nextOrder: 1, nextToken: 1, stock: new Map(PRODUCTS.map((p) => [p.id, p.stock])) };
}
reset();

const json = (res, status, body, headers = {}) => {
  res.writeHead(status, { "content-type": "application/json; charset=utf-8", ...headers });
  res.end(body === undefined ? "" : JSON.stringify(body));
};
const html = (res, body) => { res.writeHead(200, { "content-type": "text/html; charset=utf-8" }); res.end(body); };
const product = (p) => ({ ...p, stock: state.stock.get(p.id) });
function readBody(req) {
  return new Promise((done) => {
    let s = "";
    req.on("data", (d) => (s += d));
    req.on("end", () => { try { done(s ? JSON.parse(s) : {}); } catch { done(null); } });
  });
}
function userOf(req) {
  const m = /^Bearer (\S+)$/.exec(req.headers.authorization ?? "");
  return m ? state.sessions.get(m[1]) : undefined;
}

async function api(req, res, url) {
  const path = url.pathname;
  if (req.method === "GET" && path === "/api/health") return json(res, 200, { status: "ok" });
  if (req.method === "POST" && path === "/api/test/reset") { reset(); return json(res, 204); }
  if (req.method === "POST" && path === "/api/login") {
    const b = await readBody(req);
    if (!b || typeof b.email !== "string" || typeof b.password !== "string") return json(res, 400, { error: "email and password are required" });
    const u = USERS.find((x) => x.email === b.email && x.password === b.password);
    if (!u) return json(res, 401, { error: "wrong email or password" });
    const token = `tok-${u.id}-${state.nextToken++}`;
    state.sessions.set(token, u);
    return json(res, 200, { token, user: { id: u.id, email: u.email } });
  }
  if (req.method === "GET" && path === "/api/products") {
    const sort = url.searchParams.get("sort") ?? "name";
    if (!SORTS[sort]) return json(res, 400, { error: `sort must be one of ${Object.keys(SORTS).join(", ")}` });
    const cat = url.searchParams.get("category") ?? "";
    const q = (url.searchParams.get("q") ?? "").toLowerCase();
    const items = PRODUCTS.filter((p) => (!cat || p.category === cat) && (!q || p.name.toLowerCase().includes(q))).sort(SORTS[sort]).map(product);
    return json(res, 200, { items, total: items.length });
  }
  const one = /^\/api\/products\/([\w-]+)$/.exec(path);
  if (req.method === "GET" && one) {
    const p = PRODUCTS.find((x) => x.id === one[1]);
    return p ? json(res, 200, product(p)) : json(res, 404, { error: "product not found" });
  }
  if (path === "/api/orders") {
    const u = userOf(req);
    if (!u) return json(res, 401, { error: "sign in first" });
    if (req.method === "GET") return json(res, 200, { items: state.orders.filter((o) => o.userId === u.id).map(({ userId, ...o }) => o) });
    if (req.method !== "POST") return json(res, 405, { error: "method not allowed" });
    const key = req.headers["idempotency-key"];
    if (key && state.keys.has(`${u.id}:${key}`)) { const prev = state.keys.get(`${u.id}:${key}`); return json(res, prev.status, prev.body); }
    const b = await readBody(req);
    if (!b || !Array.isArray(b.items) || b.items.length === 0) return json(res, 400, { error: "items must be a non-empty list" });
    const lines = [];
    for (const it of b.items) {
      if (!it || typeof it.productId !== "string" || !validateQty(it.qty)) return json(res, 400, { error: "each item needs a productId and a qty from 1 to 10" });
      const p = PRODUCTS.find((x) => x.id === it.productId);
      if (!p) return json(res, 404, { error: `product ${it.productId} not found` });
      if (it.qty > state.stock.get(p.id)) return json(res, 409, { error: `only ${state.stock.get(p.id)} of ${p.id} left` });
      lines.push({ productId: p.id, name: p.name, price: p.price, qty: it.qty });
    }
    for (const l of lines) state.stock.set(l.productId, state.stock.get(l.productId) - l.qty);
    const order = { id: `o${String(state.nextOrder++).padStart(4, "0")}`, status: "placed", items: lines, total: orderTotal(lines) };
    state.orders.push({ ...order, userId: u.id });
    // PLANTED BUG 2 (status code): the contract says 201 Created.
    const reply = { status: 200, body: order };
    if (key) state.keys.set(`${u.id}:${key}`, reply);
    return json(res, reply.status, reply.body);
  }
  return json(res, 404, { error: "no such endpoint" });
}

const page = (title, body, script = "") => `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title} · Practice app</title>
<style>body{font-family:system-ui,sans-serif;margin:0;color:#1a1a1a;background:#fff}header{display:flex;gap:1rem;align-items:center;padding:.75rem 1rem;border-bottom:1px solid #ccc}
nav a{margin-right:1rem;color:#0b4f9c}main{padding:1rem;max-width:48rem}label{display:block;margin:.5rem 0 .25rem}input,select,button{font:inherit;padding:.4rem}
button{background:#0b4f9c;color:#fff;border:0;border-radius:4px;cursor:pointer}ul{list-style:none;padding:0}li{border:1px solid #ddd;border-radius:6px;padding:.75rem;margin:.5rem 0}
.error{color:#b00020}.row{display:flex;gap:1rem;flex-wrap:wrap;align-items:end}</style></head>
<body><header>${title === "Products" ? '<img src="/logo.svg" width="32" height="32">' : '<img src="/logo.svg" width="32" height="32" alt="Practice app logo">'}
<nav aria-label="Main"><a href="/products">Products</a><a href="/cart">Cart (<span id="cart-count">0</span>)</a><a href="/login">Sign in</a></nav></header>
<main>${body}</main>
<script>const cart=()=>JSON.parse(localStorage.getItem("qa_cart")||"[]");const saveCart=(c)=>{localStorage.setItem("qa_cart",JSON.stringify(c));document.getElementById("cart-count").textContent=c.reduce((s,l)=>s+l.qty,0)};saveCart(cart());${script}</script>
</body></html>`;

const LOGIN = page("Sign in", `<h1>Sign in</h1>
<form id="login"><label for="email">Email</label><input id="email" name="email" type="email" autocomplete="username" required>
<label for="password">Password</label><input id="password" name="password" type="password" autocomplete="current-password" required>
<p><button type="submit">Sign in</button></p><p id="login-error" class="error" role="alert"></p></form>`,
`document.getElementById("login").addEventListener("submit",async(e)=>{e.preventDefault();const r=await fetch("/api/login",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({email:email.value,password:password.value})});const b=await r.json();if(r.ok){localStorage.setItem("qa_token",b.token);location.href="/products"}else document.getElementById("login-error").textContent=b.error});`);

const PRODUCTS_PAGE = page("Products", `<h1>Products</h1>
<div class="row"><div><label for="category">Category</label><select id="category"><option value="">All</option><option value="stationery">Stationery</option><option value="home">Home</option><option value="games">Games</option></select></div>
<div><label for="sort">Sort by</label><select id="sort"><option value="name">Name</option><option value="price_asc">Price: low to high</option><option value="price_desc">Price: high to low</option></select></div>
<div><label for="q">Search</label><input id="q" type="search"></div></div>
<p id="count" role="status">Loading…</p><ul id="list" aria-label="Products"></ul>`,
`const params=new URLSearchParams(location.search);const flaky=params.get("flaky")==="1";const delay=flaky?(${flakyDelay.toString()})(params.get("seed")):0;
const label=${countLabel.toString()};
async function load(){const u=new URLSearchParams({category:category.value,sort:sort.value,q:q.value});const r=await fetch("/api/products?"+u);if(!r.ok){list.innerHTML="";document.getElementById("count").textContent="Could not load products. Try again.";return}const b=await r.json();
const show=()=>{list.innerHTML="";for(const p of b.items){const li=document.createElement("li");li.innerHTML='<h2>'+p.name+'</h2><p>₹'+p.price+' · '+p.category+'</p>';const btn=document.createElement("button");btn.textContent="Add to cart";btn.setAttribute("aria-label","Add to cart: "+p.name);btn.onclick=()=>{const c=cart();const l=c.find(x=>x.productId===p.id);if(l)l.qty++;else c.push({productId:p.id,name:p.name,price:p.price,qty:1});saveCart(c)};li.appendChild(btn);list.appendChild(li)}document.getElementById("count").textContent=label(b.total)};
if(delay)setTimeout(show,delay);else show()}
for(const el of [category,sort])el.addEventListener("change",load);q.addEventListener("input",load);load();`);

const CART_PAGE = page("Cart", `<h1>Cart</h1><ul id="lines" aria-label="Cart lines"></ul><p id="total">Total: ₹0</p>
<p><button id="place">Place order</button></p><p id="result" role="status"></p>`,
`function draw(){const c=cart();lines.innerHTML="";for(const l of c){const li=document.createElement("li");const id="qty-"+l.productId;li.innerHTML='<h2>'+l.name+'</h2><label for="'+id+'">Quantity for '+l.name+'</label><input id="'+id+'" type="number" min="1" max="10" value="'+l.qty+'">';
const rm=document.createElement("button");rm.textContent="Remove";rm.setAttribute("aria-label","Remove "+l.name);rm.onclick=()=>{saveCart(cart().filter(x=>x.productId!==l.productId));draw()};li.appendChild(rm);
li.querySelector("input").addEventListener("change",(e)=>{const n=Number(e.target.value);saveCart(cart().map(x=>x.productId===l.productId?{...x,qty:n}:x));draw()});lines.appendChild(li)}
document.getElementById("total").textContent="Total: ₹"+c.reduce((s,l)=>s+l.price*l.qty,0)}
draw();place.onclick=async()=>{const t=localStorage.getItem("qa_token");const r=await fetch("/api/orders",{method:"POST",headers:{"content-type":"application/json",authorization:"Bearer "+t},body:JSON.stringify({items:cart().map(l=>({productId:l.productId,qty:l.qty}))})});const b=await r.json();
if(r.ok){result.textContent="Order "+b.id+" placed. Total ₹"+b.total;saveCart([]);draw()}else result.textContent="Could not place the order: "+b.error};`);

const LOGO = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" rx="6" fill="#0b4f9c"/><path d="M9 16l5 5 9-10" stroke="#fff" stroke-width="3" fill="none"/></svg>`;

export const server = createServer(async (req, res) => {
  const url = new URL(req.url, "http://127.0.0.1");
  try {
    if (url.pathname.startsWith("/api/")) return await api(req, res, url);
    if (req.method !== "GET") return json(res, 405, { error: "method not allowed" });
    if (url.pathname === "/" ) { res.writeHead(302, { location: "/products" }); return res.end(); }
    if (url.pathname === "/login") return html(res, LOGIN);
    if (url.pathname === "/products") return html(res, PRODUCTS_PAGE);
    if (url.pathname === "/cart") return html(res, CART_PAGE);
    if (url.pathname === "/logo.svg") { res.writeHead(200, { "content-type": "image/svg+xml" }); return res.end(LOGO); }
    res.writeHead(404, { "content-type": "text/plain" }); res.end("Not found");
  } catch (e) { json(res, 500, { error: "internal error" }); }
});

if (process.argv[1] && import.meta.url.endsWith(process.argv[1].replace(/\\/g, "/").split("/").pop())) {
  server.listen(PORT, "127.0.0.1", () => console.log(`Practice app on http://127.0.0.1:${PORT}`));
}
