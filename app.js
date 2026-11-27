"use strict";

/* Ganti dengan nomor WhatsApp penjual (format internasional, tanpa + atau spasi). Nomor bukan rahasia. */
const WA_NUMBER = "6281234567890";
const STORE_KEY = "anyaman_cart_v1";

const PRODUCTS = [
  { id: "p1", name: "Tikar Pandan Natural", cat: "Pandan", price: 85000, size: "120 x 180 cm", desc: "Anyaman pandan halus, lembut dan sejuk untuk lesehan." },
  { id: "p2", name: "Tikar Pandan Motif Kotak", cat: "Pandan", price: 135000, size: "180 x 200 cm", desc: "Pandan dua warna dengan motif kotak khas tradisional." },
  { id: "p3", name: "Tikar Mendong Klasik", cat: "Mendong", price: 110000, size: "150 x 200 cm", desc: "Mendong tebal dan kuat, cocok untuk ruang keluarga." },
  { id: "p4", name: "Tikar Mendong Bulat", cat: "Mendong", price: 150000, size: "Diameter 150 cm", desc: "Bentuk bulat elegan untuk sudut ruang atau teras." },
  { id: "p5", name: "Tikar Rotan Anyam Rapat", cat: "Rotan", price: 220000, size: "160 x 220 cm", desc: "Rotan pilihan, awet, mudah dibersihkan dan berkelas." },
  { id: "p6", name: "Alas Meja Rotan", cat: "Rotan", price: 45000, size: "35 x 45 cm", desc: "Set alas meja rotan, isi 4 buah, tahan panas." },
  { id: "p7", name: "Tikar Purun Lipat", cat: "Purun", price: 70000, size: "100 x 180 cm", desc: "Purun ringan dan mudah dilipat, praktis dibawa piknik." },
  { id: "p8", name: "Tikar Purun Jumbo", cat: "Purun", price: 165000, size: "200 x 250 cm", desc: "Ukuran besar untuk acara keluarga, pengajian, atau hajatan." }
];
const CATS = ["Semua", "Pandan", "Mendong", "Rotan", "Purun"];

const $ = (s) => document.querySelector(s);
const rupiah = (n) => "Rp" + n.toLocaleString("id-ID");
const byId = (id) => PRODUCTS.find((p) => p.id === id);

function el(tag, cls, text) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text !== undefined) e.textContent = text;
  return e;
}

let cart = loadCart();
let activeCat = "Semua";
let query = "";

function loadCart() {
  const clean = {};
  try {
    const raw = JSON.parse(localStorage.getItem(STORE_KEY) || "{}");
    for (const p of PRODUCTS) {
      const n = Number(raw[p.id]);
      if (Number.isInteger(n) && n > 0) clean[p.id] = Math.min(n, 99);
    }
  } catch (e) { /* data rusak diabaikan */ }
  return clean;
}

function saveCart() {
  try { localStorage.setItem(STORE_KEY, JSON.stringify(cart)); } catch (e) { /* penyimpanan tidak tersedia */ }
}

function toast(msg, bad) {
  const t = el("div", "toast" + (bad ? " bad" : ""), msg);
  $("#toasts").appendChild(t);
  setTimeout(() => t.remove(), 2800);
}

function renderFilters() {
  const box = $("#filters");
  box.replaceChildren();
  CATS.forEach((c) => {
    const b = el("button", "chip", c);
    b.type = "button";
    b.setAttribute("aria-pressed", String(c === activeCat));
    b.addEventListener("click", () => { activeCat = c; renderFilters(); renderProducts(); });
    box.appendChild(b);
  });
}

function renderProducts() {
  const grid = $("#grid");
  grid.replaceChildren();
  const q = query.trim().toLowerCase();
  const list = PRODUCTS.filter((p) =>
    (activeCat === "Semua" || p.cat === activeCat) &&
    (!q || (p.name + " " + p.desc + " " + p.cat).toLowerCase().includes(q))
  );
  $("#resultInfo").textContent = list.length + " produk ditemukan";
  if (!list.length) {
    grid.appendChild(el("div", "empty", "Produk tidak ditemukan. Coba kata kunci atau kategori lain."));
    return;
  }
  list.forEach((p) => {
    const card = el("article", "card");
    const thumb = el("div", "thumb tone-" + p.cat.toLowerCase());
    thumb.setAttribute("role", "img");
    thumb.setAttribute("aria-label", "Contoh anyaman " + p.name);
    thumb.appendChild(el("span", "tag", p.cat));
    const body = el("div", "card-b");
    body.appendChild(el("h3", "", p.name));
    body.appendChild(el("span", "size", p.size));
    body.appendChild(el("p", "", p.desc));
    body.appendChild(el("div", "price", rupiah(p.price)));
    const add = el("button", "btn btn-olive block", "Tambah ke Keranjang");
    add.type = "button";
    add.addEventListener("click", () => addToCart(p.id));
    body.appendChild(add);
    card.append(thumb, body);
    grid.appendChild(card);
  });
}

function addToCart(id) {
  cart[id] = Math.min((cart[id] || 0) + 1, 99);
  saveCart(); renderCart();
  toast(byId(id).name + " ditambahkan ke keranjang");
}

function changeQty(id, d) {
  const n = (cart[id] || 0) + d;
  if (n <= 0) delete cart[id]; else cart[id] = Math.min(n, 99);
  saveCart(); renderCart();
}

function removeItem(id) {
  delete cart[id];
  saveCart(); renderCart();
  toast("Produk dihapus dari keranjang");
}

function cartTotal() {
  return Object.keys(cart).reduce((s, id) => s + byId(id).price * cart[id], 0);
}

function renderCart() {
  const box = $("#cartItems");
  box.replaceChildren();
  const ids = Object.keys(cart);
  const count = ids.reduce((s, id) => s + cart[id], 0);
  $("#cartCount").textContent = String(count);
  $("#cartTotal").textContent = rupiah(cartTotal());
  $("#checkout").disabled = !ids.length;
  if (!ids.length) {
    box.appendChild(el("p", "muted", "Keranjang masih kosong. Yuk pilih tikar favorit Anda."));
    return;
  }
  ids.forEach((id) => {
    const p = byId(id);
    const row = el("div", "item");
    const top = el("div", "item-top");
    top.append(el("strong", "", p.name), el("span", "", rupiah(p.price * cart[id])));
    const q = el("div", "qty");
    const minus = el("button", "", "\u2212");
    minus.type = "button"; minus.setAttribute("aria-label", "Kurangi jumlah " + p.name);
    minus.addEventListener("click", () => changeQty(id, -1));
    const out = el("output", "", String(cart[id]));
    const plus = el("button", "", "+");
    plus.type = "button"; plus.setAttribute("aria-label", "Tambah jumlah " + p.name);
    plus.addEventListener("click", () => changeQty(id, 1));
    const rm = el("button", "rm", "Hapus");
    rm.type = "button";
    rm.addEventListener("click", () => removeItem(id));
    q.append(minus, out, plus, rm);
    row.append(top, q);
    box.appendChild(row);
  });
}

function openCart() {
  $("#drawer").classList.add("open");
  $("#drawer").setAttribute("aria-hidden", "false");
  $("#overlay").hidden = false;
  $("#closeCart").focus();
}

function closeCart() {
  $("#drawer").classList.remove("open");
  $("#drawer").setAttribute("aria-hidden", "true");
  $("#overlay").hidden = true;
  $("#cartBtn").focus();
}

function checkout() {
  const err = $("#formErr");
  const name = $("#custName").value.trim().replace(/\s+/g, " ");
  const addr = $("#custAddr").value.trim().replace(/\s+/g, " ");
  err.textContent = "";
  if (!Object.keys(cart).length) { toast("Keranjang masih kosong", true); return; }
  if (!/^[\p{L}\p{M}' .-]{2,50}$/u.test(name)) { err.textContent = "Nama wajib diisi (2-50 huruf)."; $("#custName").focus(); return; }
  if (addr.length < 5 || addr.length > 120 || /[<>]/.test(addr)) { err.textContent = "Alamat/kota wajib diisi (5-120 karakter, tanpa < >)."; $("#custAddr").focus(); return; }

  const lines = Object.keys(cart).map((id, i) => {
    const p = byId(id);
    return (i + 1) + ". " + p.name + " (" + p.size + ") x" + cart[id] + " = " + rupiah(p.price * cart[id]);
  });
  const text = [
    "Halo, saya ingin memesan:", "", ...lines, "",
    "Total: " + rupiah(cartTotal()), "",
    "Nama: " + name, "Alamat: " + addr, "", "Mohon info ketersediaan dan ongkir. Terima kasih."
  ].join("\n");
  const url = "https://wa.me/" + WA_NUMBER + "?text=" + encodeURIComponent(text);
  const w = window.open(url, "_blank", "noopener,noreferrer");
  if (!w) { toast("Pop-up diblokir. Izinkan pop-up lalu coba lagi.", true); return; }
  toast("Mengarahkan ke WhatsApp...");
}

function init() {
  $("#year").textContent = String(new Date().getFullYear());
  $("#waLink").href = "https://wa.me/" + WA_NUMBER + "?text=" + encodeURIComponent("Halo, saya ingin bertanya tentang tikar anyaman.");
  renderFilters(); renderProducts(); renderCart();

  $("#search").addEventListener("input", (e) => { query = e.target.value.slice(0, 40); renderProducts(); });
  $("#cartBtn").addEventListener("click", openCart);
  $("#closeCart").addEventListener("click", closeCart);
  $("#overlay").addEventListener("click", closeCart);
  $("#checkout").addEventListener("click", checkout);
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && $("#drawer").classList.contains("open")) closeCart(); });

  const menuBtn = $("#menuBtn"), nav = $("#nav");
  menuBtn.addEventListener("click", () => {
    const open = nav.classList.toggle("open");
    menuBtn.setAttribute("aria-expanded", String(open));
  });
  nav.addEventListener("click", (e) => {
    if (e.target.tagName === "A") { nav.classList.remove("open"); menuBtn.setAttribute("aria-expanded", "false"); }
  });
}

document.addEventListener("DOMContentLoaded", init);
