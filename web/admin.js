const $ = (selector) => document.querySelector(selector);
const CATEGORY_NAMES = { bedroom: "Спальные гарнитуры", beds: "Кровати", wardrobes: "Шкафы", dressers: "Туалетные столики", details: "Комоды, тумбы, зеркала", living: "Гостиная", dining: "Столовая" };
const MAX_PHOTOS = 16;

let csrfToken = "";
let products = [];
let productFilter = "all";
let editingId = null;
let photos = [];
let uploading = 0;

/* ------------------------------------------------------------ helpers */

function node(tag, className, text) {
  const result = document.createElement(tag);
  if (className) result.className = className;
  if (text !== undefined && text !== null) result.textContent = text;
  return result;
}

function icon(id, className = "") {
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  if (className) svg.setAttribute("class", className);
  const use = document.createElementNS("http://www.w3.org/2000/svg", "use");
  use.setAttribute("href", `#${id}`);
  svg.append(use);
  return svg;
}

function setFeedback(target, message, isError = false) {
  target.textContent = message;
  target.classList.toggle("is-error", isError);
}

function formatPrice(price) {
  return price ? `${Number(price).toLocaleString("ru-RU")} сомони` : "Цена договорная";
}

let toastTimer;
function toast(message) {
  const box = $("#toast");
  box.textContent = message;
  box.hidden = false;
  requestAnimationFrame(() => box.classList.add("is-visible"));
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    box.classList.remove("is-visible");
    setTimeout(() => { box.hidden = true; }, 250);
  }, 2200);
}

async function api(path, options = {}) {
  const headers = new Headers(options.headers || {});
  if (options.body && !(options.body instanceof FormData)) headers.set("Content-Type", "application/json");
  if (csrfToken && options.method && options.method !== "GET") headers.set("X-CSRF-Token", csrfToken);
  const response = await fetch(path, { ...options, headers, credentials: "same-origin" });
  if (response.status === 401 && path !== "/api/admin/login") {
    showLogin();
    throw new Error("Сеанс завершён. Войдите ещё раз.");
  }
  if (response.status === 204) return null;
  let result = {};
  try {
    result = await response.json();
  } catch {
    result = {};
  }
  if (!response.ok) throw new Error(result.error || "Не удалось выполнить запрос.");
  return result;
}

/* ------------------------------------------------------------ session */

function showLogin() {
  csrfToken = "";
  $("#login-view").hidden = false;
  $("#app").hidden = true;
}

async function showApp(token) {
  csrfToken = token;
  $("#login-view").hidden = true;
  $("#app").hidden = false;
  await Promise.allSettled([loadProducts(), loadShop()]);
  if ("serviceWorker" in navigator && window.isSecureContext) {
    navigator.serviceWorker.register("/admin-sw.js", { scope: "/admin" }).catch(() => {});
  }
}

$("#login-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const feedback = $("#login-feedback");
  button.disabled = true;
  setFeedback(feedback, "Проверяем…");
  try {
    const result = await api("/api/admin/login", {
      method: "POST",
      body: JSON.stringify({ username: form.username.value, password: form.password.value }),
    });
    form.reset();
    setFeedback(feedback, "");
    await showApp(result.csrfToken);
  } catch (error) {
    setFeedback(feedback, error.message, true);
  } finally {
    button.disabled = false;
  }
});

$("#logout-button").addEventListener("click", async () => {
  if (!window.confirm("Выйти из панели управления?")) return;
  try {
    await api("/api/admin/logout", { method: "POST" });
  } catch {
    /* ignore */
  }
  showLogin();
});

/* ------------------------------------------------------------ tabs & navbar */

function switchTab(name) {
  document.querySelectorAll(".tab").forEach((tab) => tab.classList.toggle("is-active", tab.dataset.tab === name));
  document.querySelectorAll("[data-view]").forEach((view) => view.classList.toggle("is-active", view.dataset.view === name));
  window.scrollTo(0, 0);
  updateNavbars();
}

document.querySelectorAll(".tab").forEach((tab) => tab.addEventListener("click", () => switchTab(tab.dataset.tab)));

function updateNavbars() {
  const scrolled = window.scrollY > 30;
  document.querySelectorAll(".view.is-active > .navbar").forEach((bar) => bar.classList.toggle("is-scrolled", scrolled));
}
window.addEventListener("scroll", updateNavbars, { passive: true });

/* ------------------------------------------------------------ products list */

function renderProducts() {
  const list = $("#product-list");
  list.replaceChildren();
  $("#product-count").textContent = products.length ? String(products.length) : "";
  const query = $("#product-search").value.trim().toLowerCase();
  const visible = [...products].reverse().filter((product) => {
    if (productFilter === "sold" && !product.sold) return false;
    if (productFilter === "available" && product.sold) return false;
    return !query || `${product.name} ${product.description || ""}`.toLowerCase().includes(query);
  });

  if (visible.length === 0) {
    const empty = node("div", "empty");
    empty.append(node("b", "", products.length ? "Ничего не найдено" : "Товаров пока нет"), node("span", "", "Нажмите «+», чтобы добавить первый товар с фото."));
    list.append(empty);
    return;
  }
  for (const product of visible) {
    const item = node("button", "list-item");
    item.type = "button";
    const image = document.createElement("img");
    image.className = "list-thumb";
    image.src = String(product.image || "").replace(/^\/media\/uploads\/([a-f0-9]{24})\.(?:jpg|png|webp)$/, "/media/thumbs/$1.webp");
    image.alt = "";
    image.loading = "lazy";
    const main = node("div", "list-main");
    const top = node("div", "list-top");
    top.append(node("b", "", product.name));
    const tags = node("div", "list-sub");
    const tagRow = node("span");
    tagRow.append(node("i", "tag", CATEGORY_NAMES[product.category] || product.category));
    if (product.sold) tagRow.append(" ", node("i", "tag tag-sold", "Продано"));
    else if (product.label) tagRow.append(" ", node("i", "tag tag-label", product.label));
    tags.append(tagRow);
    main.append(top, node("span", "price-line", formatPrice(product.price)), tags);
    item.append(image, main, icon("t-chev", "chev"));
    item.querySelector(".chev").style.cssText = "width:16px;height:16px;color:var(--tertiary)";
    item.addEventListener("click", () => openProductSheet(product));
    list.append(item);
  }
}

async function loadProducts() {
  products = await api("/api/admin/products");
  renderProducts();
}

$("#product-search").addEventListener("input", renderProducts);
document.querySelectorAll("#product-filter button").forEach((button) => {
  button.addEventListener("click", () => {
    productFilter = button.dataset.filter;
    document.querySelectorAll("#product-filter button").forEach((other) => other.classList.toggle("is-active", other === button));
    renderProducts();
  });
});

/* ------------------------------------------------------------ product sheet */

const sheet = $("#product-sheet");
const backdrop = $("#sheet-backdrop");
const productForm = $("#product-form");

function openSheet(target) {
  backdrop.hidden = false;
  target.hidden = false;
  document.body.classList.add("is-locked");
  requestAnimationFrame(() => {
    backdrop.classList.add("is-visible");
    target.classList.add("is-open");
  });
}

function closeSheet(target) {
  backdrop.classList.remove("is-visible");
  target.classList.remove("is-open");
  document.body.classList.remove("is-locked");
  setTimeout(() => {
    target.hidden = true;
    if (!document.querySelector(".sheet.is-open")) backdrop.hidden = true;
  }, 320);
}

backdrop.addEventListener("click", () => document.querySelectorAll(".sheet.is-open").forEach(closeSheet));

function openProductSheet(product = null) {
  editingId = product ? product.id : null;
  productForm.reset();
  setFeedback($("#product-feedback"), "");
  setFeedback($("#photo-feedback"), "");
  $("#sheet-title").textContent = product ? "Редактирование" : "Новый товар";
  $("#sheet-danger").hidden = !product;
  photos = product ? [...(product.images || [product.image])] : [];
  if (product) {
    productForm.name.value = product.name;
    productForm.price.value = product.price || "";
    productForm.category.value = product.category;
    productForm.label.value = product.label || "";
    productForm.description.value = product.description || "";
    productForm.name_ru.value = product.name_ru || "";
    productForm.label_ru.value = product.label_ru || "";
    productForm.description_ru.value = product.description_ru || "";
    productForm.sold.checked = Boolean(product.sold);
    $("#sheet-view").href = `/product/${encodeURIComponent(product.id)}`;
  }
  renderPhotos();
  sheet.querySelector(".sheet-body").scrollTop = 0;
  openSheet(sheet);
}

$("#add-product").addEventListener("click", () => openProductSheet());
$("#add-product-bottom").addEventListener("click", () => openProductSheet());
$("#sheet-cancel").addEventListener("click", () => closeSheet(sheet));

function renderPhotos() {
  const grid = $("#photo-grid");
  grid.replaceChildren();
  photos.forEach((src, index) => {
    const tile = node("div", index === 0 ? "photo-tile is-main" : "photo-tile");
    if (src.startsWith("blob:")) tile.classList.add("is-loading");
    const image = document.createElement("img");
    image.src = src;
    image.alt = `Фото ${index + 1}`;
    const makeMain = node("button", "make-main");
    makeMain.type = "button";
    makeMain.setAttribute("aria-label", "Сделать главным");
    makeMain.addEventListener("click", () => {
      if (index === 0 || src.startsWith("blob:")) return;
      photos.splice(index, 1);
      photos.unshift(src);
      renderPhotos();
    });
    const remove = node("button", "remove", "×");
    remove.type = "button";
    remove.setAttribute("aria-label", "Удалить фото");
    remove.addEventListener("click", () => {
      photos.splice(index, 1);
      renderPhotos();
    });
    tile.append(image, makeMain);
    if (index === 0) tile.append(node("span", "main-tag", "Главное"));
    tile.append(remove);
    grid.append(tile);
  });
  if (photos.length < MAX_PHOTOS) {
    const add = node("button", "photo-add");
    add.type = "button";
    add.append(icon("t-camera"), node("span", "", "Добавить"));
    add.addEventListener("click", () => $("#photo-input").click());
    grid.append(add);
  }
}

function loadImage(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const image = new Image();
    image.onload = () => resolve({ image, url });
    image.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("decode"));
    };
    image.src = url;
  });
}

// Shrinks iPhone photos (often 4000px+, HEIC) to a light JPEG before upload.
async function preparePhoto(file) {
  try {
    const { image, url } = await loadImage(file);
    const scale = Math.min(1, 1600 / Math.max(image.naturalWidth, image.naturalHeight));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(image.naturalWidth * scale);
    canvas.height = Math.round(image.naturalHeight * scale);
    canvas.getContext("2d").drawImage(image, 0, 0, canvas.width, canvas.height);
    URL.revokeObjectURL(url);
    const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.85));
    if (blob) return blob;
  } catch {
    /* fall back to the original file */
  }
  return file;
}

$("#photo-input").addEventListener("change", async (event) => {
  const files = [...event.target.files].slice(0, MAX_PHOTOS - photos.length);
  event.target.value = "";
  if (!files.length) return;
  const feedback = $("#photo-feedback");
  setFeedback(feedback, files.length > 1 ? `Загружаем ${files.length} фото…` : "Загружаем фото…");
  await Promise.all(files.map(async (file) => {
    const preview = URL.createObjectURL(file);
    photos.push(preview);
    renderPhotos();
    uploading += 1;
    try {
      const blob = await preparePhoto(file);
      const data = new FormData();
      data.append("file", blob, "photo.jpg");
      const { url } = await api("/api/admin/upload", { method: "POST", body: data });
      const position = photos.indexOf(preview);
      if (position !== -1) photos[position] = url;
    } catch (error) {
      photos = photos.filter((src) => src !== preview);
      setFeedback(feedback, error.message, true);
    } finally {
      uploading -= 1;
      URL.revokeObjectURL(preview);
      renderPhotos();
    }
  }));
  if (!feedback.classList.contains("is-error")) setFeedback(feedback, "");
});

productForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const feedback = $("#product-feedback");
  if (uploading) return setFeedback(feedback, "Подождите, фото ещё загружаются…", true);
  const images = photos.filter((src) => !src.startsWith("blob:"));
  if (!images.length) return setFeedback(feedback, "Добавьте хотя бы одно фото.", true);
  if (!productForm.name.value.trim()) return setFeedback(feedback, "Укажите название.", true);

  const body = {
    name: productForm.name.value.trim(),
    category: productForm.category.value,
    description: productForm.description.value.trim(),
    label: productForm.label.value.trim(),
    name_ru: productForm.name_ru.value.trim(),
    label_ru: productForm.label_ru.value.trim(),
    description_ru: productForm.description_ru.value.trim(),
    images,
    sold: productForm.sold.checked,
  };
  if (productForm.price.value) body.price = productForm.price.value;

  const save = $("#sheet-save");
  save.disabled = true;
  setFeedback(feedback, "Сохраняем…");
  try {
    if (editingId) {
      await api(`/api/admin/products/${encodeURIComponent(editingId)}`, { method: "PUT", body: JSON.stringify(body) });
    } else {
      await api("/api/admin/products", { method: "POST", body: JSON.stringify(body) });
    }
    await loadProducts();
    closeSheet(sheet);
    toast(editingId ? "Изменения сохранены" : "Товар опубликован на сайте");
  } catch (error) {
    setFeedback(feedback, error.message, true);
  } finally {
    save.disabled = false;
  }
});

$("#sheet-delete").addEventListener("click", async () => {
  if (!editingId) return;
  const product = products.find((entry) => entry.id === editingId);
  if (!window.confirm(`Удалить «${product?.name || "товар"}» с сайта? Это нельзя отменить.`)) return;
  try {
    await api(`/api/admin/products/${encodeURIComponent(editingId)}`, { method: "DELETE" });
    await loadProducts();
    closeSheet(sheet);
    toast("Товар удалён");
  } catch (error) {
    setFeedback($("#product-feedback"), error.message, true);
  }
});

/* ------------------------------------------------------------ shop settings */

const shopForm = $("#shop-form");

async function loadShop() {
  const shop = await api("/api/admin/shop");
  for (const [key, value] of Object.entries(shop)) {
    if (shopForm.elements[key]) shopForm.elements[key].value = value;
  }
}

shopForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const feedback = $("#shop-feedback");
  const data = Object.fromEntries(new FormData(shopForm).entries());
  const button = shopForm.querySelector('button[type="submit"]');
  button.disabled = true;
  setFeedback(feedback, "Сохраняем…");
  try {
    const saved = await api("/api/admin/shop", { method: "PUT", body: JSON.stringify(data) });
    for (const [key, value] of Object.entries(saved)) {
      if (shopForm.elements[key]) shopForm.elements[key].value = value;
    }
    setFeedback(feedback, "");
    toast("Настройки магазина сохранены");
  } catch (error) {
    setFeedback(feedback, error.message, true);
  } finally {
    button.disabled = false;
  }
});

$("#install-help").addEventListener("click", () => openSheet($("#install-sheet")));
$("#install-close").addEventListener("click", () => closeSheet($("#install-sheet")));

/* ------------------------------------------------------------ start */

document.addEventListener("keydown", (event) => {
  if (event.key !== "Escape") return;
  const open = document.querySelector(".sheet.is-open");
  if (open) closeSheet(open);
});

(async function restoreSession() {
  try {
    const session = await api("/api/admin/session");
    await showApp(session.csrfToken);
  } catch {
    showLogin();
  }
})();
