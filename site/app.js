const PRODUCTS = [
  {
    id: "bracket-set",
    name: "Parametric Bracket Set",
    category: "mounts",
    price: 18,
    material: "PETG / graphite",
    lead: "2 day print",
    description:
      "Rigid right-angle brackets with reinforced ribs for shelves, enclosures, and bench fixtures.",
    focus: "58% 42%",
    swatches: ["#202620", "#14756f", "#f0b429"],
  },
  {
    id: "camera-mount",
    name: "Adjustable Camera Mount",
    category: "mounts",
    price: 24,
    material: "ASA / black",
    lead: "3 day print",
    description:
      "Low-profile pivot mount for webcams, inspection cameras, and compact shop sensors.",
    focus: "77% 44%",
    swatches: ["#111111", "#bb4b35", "#f5f7f2"],
  },
  {
    id: "cable-comb",
    name: "Rack Cable Comb",
    category: "organizers",
    price: 12,
    material: "PLA+ / color",
    lead: "1 day print",
    description:
      "Snap-in combs for routing USB, Ethernet, and low-voltage cable bundles cleanly.",
    focus: "42% 54%",
    swatches: ["#14756f", "#f0b429", "#6c8a3f"],
  },
  {
    id: "drawer-inserts",
    name: "Modular Drawer Inserts",
    category: "organizers",
    price: 31,
    material: "PLA / matte",
    lead: "3 day print",
    description:
      "Grid-fit trays for fasteners, nozzles, driver bits, blades, and small electronics.",
    focus: "30% 38%",
    swatches: ["#f5f7f2", "#60665d", "#bb4b35"],
  },
  {
    id: "gear-knobs",
    name: "Utility Gear Knobs",
    category: "mechanical",
    price: 16,
    material: "PETG / yellow",
    lead: "2 day print",
    description:
      "Textured knobs for jigs, clamps, printer upgrades, and quick-release shop hardware.",
    focus: "66% 65%",
    swatches: ["#f0b429", "#202620", "#14756f"],
  },
  {
    id: "tpu-feet",
    name: "TPU Isolation Feet",
    category: "mechanical",
    price: 14,
    material: "TPU / charcoal",
    lead: "2 day print",
    description:
      "Flexible anti-vibration feet for electronics cases, printers, small machines, and tools.",
    focus: "50% 74%",
    swatches: ["#202620", "#6c8a3f", "#ffffff"],
  },
];

const USERS_KEY = "layerforge_users_v1";
const SESSION_KEY = "layerforge_session_v1";
const CART_KEY = "layerforge_cart_v1";
const QUOTES_KEY = "layerforge_quotes_v1";
const SUPABASE_SETTINGS = window.LAYERFORGE_SUPABASE || {};

const money = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});

const supabaseClient = createSupabaseClient();

const productGrid = document.querySelector("#productGrid");
const filterButtons = document.querySelectorAll("[data-filter]");
const cartPanel = document.querySelector("#cartPanel");
const cartToggle = document.querySelector("#cartToggle");
const cartClose = document.querySelector("#cartClose");
const drawerBackdrop = document.querySelector("#drawerBackdrop");
const cartCount = document.querySelector("#cartCount");
const cartItems = document.querySelector("#cartItems");
const cartSubtotal = document.querySelector("#cartSubtotal");
const checkoutButton = document.querySelector("#checkoutButton");
const checkoutStatus = document.querySelector("#checkoutStatus");
const authBackdrop = document.querySelector("#authBackdrop");
const authTitle = document.querySelector("#authTitle");
const authClose = document.querySelector("#authClose");
const authStatus = document.querySelector("#authStatus");
const authTabs = document.querySelectorAll("[data-auth-tab]");
const authForms = document.querySelectorAll("[data-auth-form]");
const loginForm = document.querySelector("#loginForm");
const registerForm = document.querySelector("#registerForm");
const accountPanel = document.querySelector("#accountPanel");
const accountName = document.querySelector("#accountName");
const logoutButton = document.querySelector("#logoutButton");
const quoteForm = document.querySelector("#quoteForm");
const quoteStatus = document.querySelector("#quoteStatus");

let activeFilter = "all";
let cart = loadCart();
let currentAccount = supabaseClient ? null : readJson(SESSION_KEY, null);

function createSupabaseClient() {
  const url = String(SUPABASE_SETTINGS.url || "").trim();
  const anonKey = String(
    SUPABASE_SETTINGS.anonKey || SUPABASE_SETTINGS.publishableKey || ""
  ).trim();

  if (!url || !anonKey || !window.supabase?.createClient) {
    return null;
  }

  try {
    return window.supabase.createClient(url, anonKey, {
      auth: {
        autoRefreshToken: true,
        persistSession: true,
        detectSessionInUrl: true,
      },
    });
  } catch (error) {
    console.warn("Supabase could not be initialized.", error);
    return null;
  }
}

function readJson(key, fallback) {
  try {
    const value = localStorage.getItem(key);
    return value ? JSON.parse(value) : fallback;
  } catch {
    return fallback;
  }
}

function writeJson(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

function loadCart() {
  const entries = readJson(CART_KEY, []);
  return new Map(entries);
}

function saveCart() {
  writeJson(CART_KEY, Array.from(cart.entries()));
}

function renderProducts() {
  productGrid.textContent = "";
  const products =
    activeFilter === "all"
      ? PRODUCTS
      : PRODUCTS.filter((product) => product.category === activeFilter);

  products.forEach((product) => {
    const card = document.createElement("article");
    card.className = "product-card";

    const imageWrap = document.createElement("div");
    imageWrap.className = "product-image";

    const image = document.createElement("img");
    image.src = "./assets/printed-parts-hero.png";
    image.alt = `${product.name} product photo`;
    image.loading = "lazy";
    image.style.objectPosition = product.focus;

    const body = document.createElement("div");
    body.className = "product-body";

    const meta = document.createElement("div");
    meta.className = "product-meta";

    const pill = document.createElement("span");
    pill.className = "pill";
    pill.textContent = product.material;

    const price = document.createElement("strong");
    price.className = "price";
    price.textContent = money.format(product.price);

    const title = document.createElement("h3");
    title.textContent = product.name;

    const description = document.createElement("p");
    description.textContent = product.description;

    const swatches = document.createElement("div");
    swatches.className = "swatches";
    product.swatches.forEach((color) => {
      const swatch = document.createElement("span");
      swatch.className = "swatch";
      swatch.style.background = color;
      swatch.setAttribute("aria-hidden", "true");
      swatches.append(swatch);
    });

    const addButton = document.createElement("button");
    addButton.className = "button";
    addButton.type = "button";
    addButton.textContent = "Add to cart";
    addButton.addEventListener("click", () => addToCart(product.id));

    imageWrap.append(image);
    meta.append(pill, price);
    body.append(meta, title, description, swatches, addButton);
    card.append(imageWrap, body);
    productGrid.append(card);
  });
}

function addToCart(productId) {
  const current = cart.get(productId) || 0;
  cart.set(productId, current + 1);
  saveCart();
  renderCart();
  openCart();
}

function updateQuantity(productId, delta) {
  const nextQuantity = (cart.get(productId) || 0) + delta;
  if (nextQuantity <= 0) {
    cart.delete(productId);
  } else {
    cart.set(productId, nextQuantity);
  }
  saveCart();
  renderCart();
}

function renderCart() {
  cartItems.textContent = "";
  let subtotal = 0;
  let count = 0;

  if (cart.size === 0) {
    const empty = document.createElement("p");
    empty.className = "empty-state";
    empty.textContent = "Your cart is empty.";
    cartItems.append(empty);
  }

  cart.forEach((quantity, productId) => {
    const product = PRODUCTS.find((item) => item.id === productId);
    if (!product) return;

    subtotal += product.price * quantity;
    count += quantity;

    const item = document.createElement("article");
    item.className = "cart-item";

    const info = document.createElement("div");
    const title = document.createElement("h3");
    title.textContent = product.name;
    const line = document.createElement("p");
    line.textContent = `${money.format(product.price)} each`;
    info.append(title, line);

    const controls = document.createElement("div");
    controls.className = "qty-controls";

    const decrease = document.createElement("button");
    decrease.className = "qty-button";
    decrease.type = "button";
    decrease.textContent = "-";
    decrease.setAttribute("aria-label", `Decrease ${product.name} quantity`);
    decrease.addEventListener("click", () => updateQuantity(product.id, -1));

    const amount = document.createElement("strong");
    amount.textContent = String(quantity);

    const increase = document.createElement("button");
    increase.className = "qty-button";
    increase.type = "button";
    increase.textContent = "+";
    increase.setAttribute("aria-label", `Increase ${product.name} quantity`);
    increase.addEventListener("click", () => updateQuantity(product.id, 1));

    controls.append(decrease, amount, increase);
    item.append(info, controls);
    cartItems.append(item);
  });

  cartCount.textContent = String(count);
  cartSubtotal.textContent = money.format(subtotal);
}

function openCart() {
  cartPanel.classList.add("open");
  cartPanel.setAttribute("aria-hidden", "false");
  cartToggle.setAttribute("aria-expanded", "true");
  drawerBackdrop.hidden = false;
}

function closeCart() {
  cartPanel.classList.remove("open");
  cartPanel.setAttribute("aria-hidden", "true");
  cartToggle.setAttribute("aria-expanded", "false");
  drawerBackdrop.hidden = true;
}

function getUsers() {
  return readJson(USERS_KEY, []);
}

function setUsers(users) {
  writeJson(USERS_KEY, users);
}

function getSession() {
  return supabaseClient ? currentAccount : readJson(SESSION_KEY, null);
}

function setSession(session) {
  currentAccount = session;
  if (supabaseClient) {
    renderAccount();
    return;
  }

  if (session) {
    writeJson(SESSION_KEY, session);
  } else {
    localStorage.removeItem(SESSION_KEY);
  }
  renderAccount();
}

async function initSupabaseAuth() {
  if (!supabaseClient) {
    renderAccount();
    return;
  }

  try {
    const { data, error } = await supabaseClient.auth.getSession();
    if (!error) {
      currentAccount = await accountFromSupabaseSession(data.session);
    }

    supabaseClient.auth.onAuthStateChange(async (_event, session) => {
      currentAccount = await accountFromSupabaseSession(session);
      renderAccount();
    });
  } catch (error) {
    console.warn("Supabase auth session could not be loaded.", error);
  }

  renderAccount();
}

async function accountFromSupabaseSession(session) {
  const user = session?.user;
  if (!user) return null;

  const fallback = {
    id: user.id,
    name: user.user_metadata?.name || user.email?.split("@")[0] || "Maker",
    email: user.email || "",
  };

  try {
    const { data, error } = await supabaseClient
      .from("profiles")
      .select("name,email")
      .eq("id", user.id)
      .maybeSingle();

    if (!error && data) {
      return {
        id: user.id,
        name: data.name || fallback.name,
        email: data.email || fallback.email,
      };
    }

    await supabaseClient.from("profiles").upsert(
      {
        id: user.id,
        name: fallback.name,
        email: fallback.email,
      },
      { onConflict: "id" }
    );
  } catch (error) {
    console.warn("Supabase profile lookup failed.", error);
  }

  return fallback;
}

function normalizeEmail(email) {
  return email.trim().toLowerCase();
}

function createSalt() {
  const values = new Uint8Array(16);
  crypto.getRandomValues(values);
  return Array.from(values, (value) => value.toString(16).padStart(2, "0")).join(
    ""
  );
}

async function hashPassword(password, salt) {
  const source = `${salt}:${password}`;
  if (crypto.subtle) {
    const bytes = new TextEncoder().encode(source);
    const digest = await crypto.subtle.digest("SHA-256", bytes);
    return Array.from(new Uint8Array(digest), (value) =>
      value.toString(16).padStart(2, "0")
    ).join("");
  }
  return btoa(unescape(encodeURIComponent(source)));
}

function showAuthStatus(message, isError = false) {
  authStatus.textContent = message;
  authStatus.style.color = isError ? "var(--oxide)" : "var(--muted)";
}

function openAuth(mode = "login") {
  authBackdrop.hidden = false;
  setAuthMode(mode);
  showAuthStatus("");
}

function closeAuth() {
  authBackdrop.hidden = true;
}

function setAuthMode(mode) {
  authTitle.textContent = mode === "register" ? "Register" : "Log in";
  authTabs.forEach((tab) => {
    const active = tab.dataset.authTab === mode;
    tab.classList.toggle("active", active);
    tab.setAttribute("aria-selected", String(active));
  });
  authForms.forEach((form) => {
    form.classList.toggle("active", form.dataset.authForm === mode);
  });
}

function renderAccount() {
  const session = getSession();
  const buttons = document.querySelectorAll("[data-auth-open]");
  if (!session) {
    accountPanel.hidden = true;
    buttons.forEach((button) => {
      button.hidden = false;
      if (button.dataset.authOpen === "login") {
        button.textContent = "Log in";
      }
      if (button.dataset.authOpen === "register") {
        button.textContent = "Register";
      }
    });
    return;
  }

  accountName.textContent = `Signed in as ${session.name}`;
  accountPanel.hidden = false;
  buttons.forEach((button) => {
    button.hidden = button.dataset.authOpen === "register";
    if (button.dataset.authOpen === "login") {
      button.textContent = session.name;
    }
  });
}

async function handleRegister(event) {
  event.preventDefault();
  const formData = new FormData(registerForm);
  const name = String(formData.get("name") || "").trim();
  const email = normalizeEmail(String(formData.get("email") || ""));
  const password = String(formData.get("password") || "");
  const confirm = String(formData.get("confirm") || "");

  if (password !== confirm) {
    showAuthStatus("Passwords do not match.", true);
    return;
  }

  if (supabaseClient) {
    const { data, error } = await supabaseClient.auth.signUp({
      email,
      password,
      options: {
        data: { name },
        emailRedirectTo: window.location.href.split("#")[0],
      },
    });

    if (error) {
      showAuthStatus(error.message, true);
      return;
    }

    if (data.session) {
      setSession(await accountFromSupabaseSession(data.session));
      showAuthStatus("Account created.");
    } else {
      showAuthStatus("Account created. Check your email to confirm sign in.");
    }

    registerForm.reset();
    return;
  }

  const users = getUsers();
  if (users.some((user) => user.email === email)) {
    showAuthStatus("An account already exists for that email.", true);
    return;
  }

  const salt = createSalt();
  const passwordHash = await hashPassword(password, salt);
  const user = {
    id: crypto.randomUUID(),
    name,
    email,
    salt,
    passwordHash,
    createdAt: new Date().toISOString(),
  };

  users.push(user);
  setUsers(users);
  setSession({ id: user.id, name: user.name, email: user.email });
  registerForm.reset();
  showAuthStatus("Account created.");
}

async function handleLogin(event) {
  event.preventDefault();
  const formData = new FormData(loginForm);
  const email = normalizeEmail(String(formData.get("email") || ""));
  const password = String(formData.get("password") || "");

  if (supabaseClient) {
    const { data, error } = await supabaseClient.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      showAuthStatus(error.message, true);
      return;
    }

    setSession(await accountFromSupabaseSession(data.session));
    loginForm.reset();
    showAuthStatus("Logged in.");
    return;
  }

  const users = getUsers();
  const user = users.find((item) => item.email === email);

  if (!user) {
    showAuthStatus("No account found for that email.", true);
    return;
  }

  const passwordHash = await hashPassword(password, user.salt);
  if (passwordHash !== user.passwordHash) {
    showAuthStatus("Password is incorrect.", true);
    return;
  }

  setSession({ id: user.id, name: user.name, email: user.email });
  loginForm.reset();
  showAuthStatus("Logged in.");
}

function getCartSnapshot() {
  return Array.from(cart.entries())
    .map(([productId, quantity]) => {
      const product = PRODUCTS.find((item) => item.id === productId);
      if (!product) return null;
      return {
        productId,
        name: product.name,
        quantity,
        unitPrice: product.price,
      };
    })
    .filter(Boolean);
}

function getCartSubtotal() {
  return getCartSnapshot().reduce(
    (total, item) => total + item.unitPrice * item.quantity,
    0
  );
}

async function saveOrderDraft(account) {
  if (!supabaseClient) return;

  const { error } = await supabaseClient.from("order_drafts").insert({
    account_id: account.id,
    items: getCartSnapshot(),
    subtotal: Number(getCartSubtotal().toFixed(2)),
  });

  if (error) throw error;
}

async function handleCheckout() {
  checkoutStatus.textContent = "";
  if (cart.size === 0) {
    checkoutStatus.textContent = "Add a part before checkout.";
    return;
  }

  const session = getSession();
  if (!session) {
    closeCart();
    openAuth("login");
    showAuthStatus("Log in before checkout.");
    return;
  }

  try {
    await saveOrderDraft(session);
  } catch (error) {
    checkoutStatus.textContent = `Order save failed: ${error.message}`;
    return;
  }

  cart.clear();
  saveCart();
  renderCart();
  checkoutStatus.textContent = "Order draft saved for testing.";
}

async function handleQuote(event) {
  event.preventDefault();
  const session = getSession();
  if (!session) {
    openAuth("register");
    showAuthStatus("Create an account before saving a quote request.");
    return;
  }

  const formData = new FormData(quoteForm);
  const quote = {
    id: crypto.randomUUID(),
    accountId: session.id,
    part: String(formData.get("part") || "").trim(),
    material: String(formData.get("material") || ""),
    notes: String(formData.get("notes") || "").trim(),
    createdAt: new Date().toISOString(),
  };

  if (supabaseClient) {
    const { error } = await supabaseClient.from("quote_requests").insert({
      account_id: session.id,
      part: quote.part,
      material: quote.material,
      notes: quote.notes,
    });

    if (error) {
      quoteStatus.textContent = `Quote save failed: ${error.message}`;
      return;
    }
  } else {
    const quotes = readJson(QUOTES_KEY, []);
    quotes.push(quote);
    writeJson(QUOTES_KEY, quotes);
  }

  quoteForm.reset();
  quoteStatus.textContent = "Quote request saved.";
}

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    activeFilter = button.dataset.filter;
    filterButtons.forEach((item) => item.classList.toggle("active", item === button));
    renderProducts();
  });
});

document.querySelectorAll("[data-auth-open]").forEach((button) => {
  button.addEventListener("click", () => openAuth(button.dataset.authOpen));
});

authTabs.forEach((tab) => {
  tab.addEventListener("click", () => setAuthMode(tab.dataset.authTab));
});

cartToggle.addEventListener("click", openCart);
cartClose.addEventListener("click", closeCart);
drawerBackdrop.addEventListener("click", closeCart);
authClose.addEventListener("click", closeAuth);
authBackdrop.addEventListener("click", (event) => {
  if (event.target === authBackdrop) closeAuth();
});
loginForm.addEventListener("submit", handleLogin);
registerForm.addEventListener("submit", handleRegister);
logoutButton.addEventListener("click", () => {
  if (supabaseClient) {
    supabaseClient.auth.signOut().finally(() => {
      setSession(null);
      showAuthStatus("Logged out.");
    });
    return;
  }

  setSession(null);
  showAuthStatus("Logged out.");
});
checkoutButton.addEventListener("click", handleCheckout);
quoteForm.addEventListener("submit", handleQuote);

document.addEventListener("keydown", (event) => {
  if (event.key !== "Escape") return;
  closeCart();
  closeAuth();
});

async function init() {
  renderProducts();
  renderCart();
  await initSupabaseAuth();
}

init();
