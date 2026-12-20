"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const ROOT = path.resolve(__dirname, "..");
const files = [];

function walk(directory) {
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    if (entry.name === ".git" || entry.name === "node_modules") continue;
    const fullPath = path.join(directory, entry.name);
    if (entry.isDirectory()) walk(fullPath);
    else files.push(fullPath);
  }
}

function relative(file) {
  return path.relative(ROOT, file).replace(/\\/g, "/");
}

function stripCssCommentsAndStrings(source) {
  return source
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'/g, "''");
}

function checkCss(file) {
  const source = stripCssCommentsAndStrings(fs.readFileSync(file, "utf8"));
  let depth = 0;
  for (const char of source) {
    if (char === "{") depth++;
    if (char === "}") depth--;
    assert.ok(depth >= 0, relative(file) + " has an unexpected closing CSS brace");
  }
  assert.equal(depth, 0, relative(file) + " has unclosed CSS braces");
}

function resolveReference(htmlFile, reference) {
  const clean = decodeURIComponent(reference.split(/[?#]/, 1)[0]);
  if (!clean || clean.startsWith("data:") || clean.startsWith("blob:")) return null;
  if (/^(?:https?:)?\/\//i.test(clean)) return null;
  return clean.startsWith("/")
    ? path.resolve(ROOT, "." + clean)
    : path.resolve(path.dirname(htmlFile), clean);
}

function checkHtml(file) {
  const source = fs.readFileSync(file, "utf8");
  const ids = [...source.matchAll(/\bid=["']([^"']+)["']/g)].map(match => match[1]);
  const seen = new Set();
  for (const id of ids) {
    assert.ok(!seen.has(id), relative(file) + " contains duplicate id: " + id);
    seen.add(id);
  }

  for (const match of source.matchAll(/<(?:script|link)\b[^>]*(?:src|href)=["']([^"']+\.(?:js|css)(?:[?#][^"']*)?)["'][^>]*>/gi)) {
    const reference = resolveReference(file, match[1]);
    if (reference) {
      assert.ok(fs.existsSync(reference), relative(file) + " references missing file: " + match[1]);
    }
  }

  for (const match of source.matchAll(/<script\b(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/gi)) {
    if (match[1].trim()) new vm.Script(match[1], { filename: relative(file) + " inline script" });
  }
}

function checkMarketplaceService() {
  const serviceFile = path.join(ROOT, "services", "marketplace-service.js");
  const source = fs.readFileSync(serviceFile, "utf8");
  const values = new Map();
  const localStorage = {
    getItem: key => values.has(key) ? values.get(key) : null,
    setItem: (key, value) => values.set(key, String(value)),
    removeItem: key => values.delete(key)
  };
  const window = {};
  vm.runInNewContext(source, { window, localStorage });
  const service = window.AdiliMarketplaceService;
  assert.ok(service, "Marketplace service must expose its public API");

  const item = { slug: "kusina-norte", restaurant: "Kusina Norte", name: "Chicken Inasal", price: 189 };
  const first = service.addCartItem([], item);
  const merged = service.addCartItem(first, item);
  assert.equal(merged.length, 1, "Matching cart items should merge");
  assert.equal(merged[0].qty, 2, "Merged cart quantity should increment");

  const reduced = service.changeCartQuantity(merged, 0, -1);
  assert.equal(reduced[0].qty, 1, "Cart quantity should decrease");
  assert.equal(service.save("cart", reduced), true, "Cart should persist");
  assert.equal(service.readArray("cart")[0].qty, 1, "Persisted cart should restore");

  const reservation = service.upsertReservation([], { id: "TEST-R1", status: "Pending" });
  assert.ok(reservation, "Reservation should save");
  assert.equal(service.readArray("bookings")[0].id, "TEST-R1");

  const order = { id: "TEST-O1", total: 189, status: "Pending" };
  assert.equal(service.commitOrder({
    orders: [],
    cart: reduced,
    order,
    lastOrder: { id: order.id, total: order.total }
  }), true, "Order commit should succeed");
  assert.equal(service.readArray("orders")[0].id, "TEST-O1");
  assert.equal(service.readArray("cart").length, 0, "Successful order commit should clear the cart");
}

walk(ROOT);
const jsFiles = files.filter(file => file.endsWith(".js"));
const cssFiles = files.filter(file => file.endsWith(".css"));
const htmlFiles = files.filter(file => file.endsWith(".html"));

for (const file of jsFiles) {
  new vm.Script(fs.readFileSync(file, "utf8"), { filename: relative(file) });
}
for (const file of cssFiles) checkCss(file);
for (const file of htmlFiles) checkHtml(file);

const packageJson = JSON.parse(fs.readFileSync(path.join(ROOT, "package.json"), "utf8"));
assert.equal(packageJson.scripts.start, "node main.js", "npm start must launch the local server");

checkMarketplaceService();

process.stdout.write(
  "Adili checks passed: " + jsFiles.length + " JavaScript files, " +
  cssFiles.length + " stylesheets, " + htmlFiles.length +
  " HTML pages, local references, duplicate IDs, and marketplace storage flows.\\n"
);
