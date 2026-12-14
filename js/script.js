

const API = "https://fakestoreapi.com/products";
let allProducts = [];


function load(key, def) {
  try { return JSON.parse(localStorage.getItem(key)) || def; } catch (e) { return def; }
}
function save(key, val) { localStorage.setItem(key, JSON.stringify(val)); }

async function getProducts() {
  if (allProducts.length) return allProducts;
  try {
    const res = await fetch(API);
    let data = await res.json();

    const imageMap = {
      1: "images/foldsack.png",
      2: "images/menscasualslim.png",
      3: "images/mencottonjacket.png",
      4: "images/mencasualslimfit.png",
      5: "images/johnhardy.png",
      6: "images/solidgold.png",
      7: "images/whitegold.png",
      8: "images/piercedowl.png",
      9: "images/wd2tb.png",
      10: "images/sandisk.png",
      11: "images/siliconPower.png",
      12: "images/playstaion.png",
      13: "images/acer.png",
      14: "images/samsung.png",
      15: "images/biylaclesen.png",
      16: "images/lockandlove.png",
      17: "images/rainjacket.png",
      18: "images/womansolidshort.png",
      19: "images/opnawomen.png",
      20: "images/danvouywomen.png"
    };

    allProducts = data.map(product => ({
      ...product,
      image: imageMap[product.id] || product.image
    }));

    save("products", allProducts);
  } catch (e) {
    allProducts = load("products", []);
  }
  return allProducts;
}



function addById(id) {
  const p = allProducts.find(x => x.id == id);
  const cart = load("cart", []);
  const item = cart.find(x => x.id == id);
  if (item) item.qty++;
  else cart.push({ id: p.id, title: p.title, price: p.price, image: p.image, qty: 1 });
  save("cart", cart);
  updateCartCount();
  toast("Added to cart!");
}
function updateCartCount() {
  const total = load("cart", []).reduce((s, i) => s + i.qty, 0);
  const el = document.getElementById("cartCount");
  if (el) el.textContent = total;
}
function toast(text) {
  const t = document.getElementById("toast");
  t.textContent = text; t.style.display = "block";
  setTimeout(() => t.style.display = "none", 1500);
}


function toggleWish(id, btn) {
  let w = load("wishlist", []);
  if (w.includes(id)) w = w.filter(x => x != id); else w.push(id);
  save("wishlist", w);
  const liked = w.includes(id);
  if (btn.dataset.long) btn.textContent = liked ? "♥ In Wishlist" : "♡ Add to Wishlist";
  else btn.textContent = liked ? "♥" : "♡";
  updateWishCount();
  if (document.body.dataset.page === "wishlist") initWishlist();   
}
function updateWishCount() {
  const el = document.getElementById("wishCount");
  if (el) el.textContent = load("wishlist", []).length;
}


function stars(rate) {
  const n = Math.round(rate);
  return "★".repeat(n) + "☆".repeat(5 - n);
}
function cardHTML(p) {
  const liked = load("wishlist", []).includes(p.id);
  return `<div class="card">
    <button class="heart" onclick="toggleWish(${p.id}, this)">${liked ? "♥" : "♡"}</button>
    <a href="product-detail.html?id=${p.id}">
      <img src="${p.image}" alt="${p.title}">
      <h3>${p.title}</h3>
    </a>
    <div class="stars">${stars(p.rating.rate)} <small>(${p.rating.count})</small></div>
    <p class="price">$${p.price.toFixed(2)}</p>
    <button onclick="addById(${p.id})">Add to Cart</button>
  </div>`;
}
function showProducts(list, targetId) {
  const box = document.getElementById(targetId);
  box.innerHTML = list.length ? list.map(cardHTML).join("") : "<p>No products found.</p>";
}


function getUser() { return load("currentUser", null); }
function showGreeting() {
  const user = getUser();
  const g = document.getElementById("greeting");
  const link = document.getElementById("loginLink");
  if (user && g) {
    g.textContent = "Welcome, " + user.name.split(" ")[0] + "!";
    link.textContent = "Account";
  }
}
async function logout() {
  localStorage.removeItem("currentUser");
  if (window.firebaseLogout) { try { await window.firebaseLogout(); } catch (e) {} }
  location.href = "index.html";
}


function setTheme() {
  if (localStorage.getItem("theme") === "dark") document.body.classList.add("dark");
}
function toggleTheme() {
  document.body.classList.toggle("dark");
  localStorage.setItem("theme", document.body.classList.contains("dark") ? "dark" : "light");
}



async function initHome() {
  const list = await getProducts();
  const top = [...list].sort((a, b) => b.rating.rate - a.rating.rate).slice(0, 4);
  showProducts(top, "featured");
}


async function initShop() {
  const list = await getProducts();
  const cats = [...new Set(list.map(p => p.category))];
  const sel = document.getElementById("category");
  cats.forEach(c => sel.innerHTML += `<option value="${c}">${c}</option>`);

  function filter() {
    const text = document.getElementById("search").value.toLowerCase();
    const cat = sel.value;
    const max = Number(document.getElementById("maxPrice").value);
    document.getElementById("maxLabel").textContent = "$" + max;
    const result = list.filter(p =>
      p.title.toLowerCase().includes(text) &&
      (cat === "all" || p.category === cat) &&
      p.price <= max);
    showProducts(result, "products");
  }
  ["search", "category", "maxPrice"].forEach(id =>
    document.getElementById(id).addEventListener("input", filter));
  filter();
}


async function initWishlist() {
  const list = await getProducts();
  const ids = load("wishlist", []);
  const liked = list.filter(p => ids.includes(p.id));
  document.getElementById("wishEmpty").style.display = liked.length ? "none" : "block";
  showProducts(liked, "wishlistGrid");
}


async function initDetail() {
  const list = await getProducts();
  const id = new URLSearchParams(location.search).get("id");
  const p = list.find(x => x.id == id);
  if (!p) { document.getElementById("detail").innerHTML = "<p>Product not found.</p>"; return; }
  document.getElementById("detail").innerHTML = `
    <img src="${p.image}" alt="${p.title}">
    <div>
      <h1>${p.title}</h1>
      <p class="stars">${stars(p.rating.rate)} ${p.rating.rate}</p>
      <p class="price" style="font-size:24px">$${p.price.toFixed(2)}</p>
      <p style="margin:15px 0">${p.description}</p>
      <button onclick="addById(${p.id})">Add to Cart</button>
      <button class="btn-light" data-long="1" onclick="toggleWish(${p.id}, this)">${load("wishlist", []).includes(p.id) ? "♥ In Wishlist" : "♡ Add to Wishlist"}</button>
    </div>`;
  const related = list.filter(x => x.category === p.category && x.id !== p.id).slice(0, 4);
  showProducts(related, "related");
}


function initCart() {
  const cart = load("cart", []);
  const body = document.getElementById("cartBody");
  body.innerHTML = "";
  let total = 0;
  cart.forEach((item, i) => {
    total += item.price * item.qty;
    body.innerHTML += `<tr>
      <td><img src="${item.image}"></td>
      <td>${item.title}</td>
      <td>$${item.price.toFixed(2)}</td>
      <td class="qty"><button onclick="changeQty(${i},-1)">-</button> ${item.qty} <button onclick="changeQty(${i},1)">+</button></td>
      <td>$${(item.price * item.qty).toFixed(2)}</td>
      <td><button class="btn-light" onclick="removeItem(${i})">Remove</button></td>
    </tr>`;
  });
  document.getElementById("empty").style.display = cart.length ? "none" : "block";
  document.getElementById("total").textContent = "Total: $" + total.toFixed(2);
}
function changeQty(i, d) {
  const cart = load("cart", []);
  cart[i].qty += d;
  if (cart[i].qty < 1) cart.splice(i, 1);
  save("cart", cart); updateCartCount(); initCart();
}
function removeItem(i) {
  const cart = load("cart", []);
  cart.splice(i, 1);
  save("cart", cart); updateCartCount(); initCart();
}
function checkout() {
  if (load("cart", []).length === 0) return toast("Cart is empty");
  save("cart", []); updateCartCount(); initCart();
  alert("Thank you! Your order has been placed (demo).");
}


function validEmail(e) { return /^\S+@\S+\.\S+$/.test(e); }
function setMsg(id, text, ok) {
  const el = document.getElementById(id);
  el.textContent = text; el.className = "msg" + (ok ? " ok" : "");
}
function showTab(name) {
  document.getElementById("loginForm").classList.toggle("hidden", name !== "login");
  document.getElementById("registerForm").classList.toggle("hidden", name !== "register");
}
function initLogin() {
  const user = getUser();
  if (user) {                                  
    document.getElementById("authArea").classList.add("hidden");
    document.getElementById("account").classList.remove("hidden");
    document.getElementById("accName").textContent = user.name;
    document.getElementById("accEmail").textContent = user.email;
    return;
  }

  document.getElementById("registerForm").addEventListener("submit", e => {
    e.preventDefault();
    const name = regName.value.trim(), email = regEmail.value.trim();
    const pass = regPass.value, pass2 = regPass2.value;
    if (name.length < 2) return setMsg("regMsg", "Enter your name.");
    if (!validEmail(email)) return setMsg("regMsg", "Enter a valid email.");
    if (pass.length < 6) return setMsg("regMsg", "Password must be at least 6 characters.");
    if (pass !== pass2) return setMsg("regMsg", "Passwords do not match.");
    const users = load("users", []);
    if (users.find(u => u.email === email)) return setMsg("regMsg", "This email is already registered.");
    users.push({ name, email, pass });
    save("users", users);
    showTab("login");
    setMsg("logMsg", "Registered! You can log in now.", true);
  });
 
  document.getElementById("loginForm").addEventListener("submit", e => {
    e.preventDefault();
    const email = logEmail.value.trim(), pass = logPass.value;
    if (!validEmail(email) || !pass) return setMsg("logMsg", "Enter email and password.");
    const u = load("users", []).find(x => x.email === email && x.pass === pass);
    if (!u) return setMsg("logMsg", "Wrong email or password.");
    save("currentUser", { name: u.name, email: u.email, provider: "local" });
    location.href = "index.html";
  });
}


function initContact() {
  document.getElementById("contactForm").addEventListener("submit", e => {
    e.preventDefault();
    if (cName.value.trim().length < 2) return setMsg("cMsg", "Enter your name.");
    if (!validEmail(cEmail.value)) return setMsg("cMsg", "Enter a valid email.");
    if (cText.value.trim().length < 10) return setMsg("cMsg", "Message must be at least 10 characters.");
    setMsg("cMsg", "Thanks! Your message was sent (demo).", true);
    e.target.reset();
  });
}


document.addEventListener("DOMContentLoaded", () => {
  setTheme(); updateCartCount(); updateWishCount(); showGreeting();
  const page = document.body.dataset.page;
  if (page === "home") initHome();
  if (page === "shop") initShop();
  if (page === "detail") initDetail();
  if (page === "cart") initCart();
  if (page === "wishlist") initWishlist();
  if (page === "login") initLogin();
  if (page === "about") initContact();
});
