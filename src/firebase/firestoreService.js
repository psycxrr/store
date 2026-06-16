// ─── Firestore Service (Firebase v8 compat) ───────────────────────────────────
import firebase from "firebase/app";
import { db } from "./config";

const timestamp = () => firebase.firestore.FieldValue.serverTimestamp();

// ── Generic helpers ───────────────────────────────────────────────────────────
const colRef = (col)      => db.collection(col);
const docRef = (col, id)  => db.collection(col).doc(id);

const getAll = async (col, order = "createdAt") => {
  const snap = await colRef(col).orderBy(order, "desc").get();
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
};

const getOne = async (col, id) => {
  const snap = await docRef(col, id).get();
  return snap.exists ? { id: snap.id, ...snap.data() } : null;
};

const create = async (col, data) => {
  const ref = await colRef(col).add({
    ...data,
    createdAt: timestamp(),
    updatedAt: timestamp(),
  });
  return ref.id;
};

const update = async (col, id, data) => {
  await docRef(col, id).update({ ...data, updatedAt: timestamp() });
};

const remove = async (col, id) => {
  await docRef(col, id).delete();
};

// ── Products ──────────────────────────────────────────────────────────────────
export const getProducts   = ()         => getAll("products");
export const getProduct    = (id)       => getOne("products", id);
export const createProduct = (data)     => create("products", data);
export const updateProduct = (id, data) => update("products", id, data);
export const deleteProduct = (id)       => remove("products", id);

// ── Collections ───────────────────────────────────────────────────────────────
export const getCollections   = ()         => getAll("collections", "name");
export const createCollection = (data)     => create("collections", data);
export const updateCollection = (id, data) => update("collections", id, data);
export const deleteCollection = (id)       => remove("collections", id);

// ── Brands ────────────────────────────────────────────────────────────────────
export const getBrands   = ()         => getAll("brands", "name");
export const createBrand = (data)     => create("brands", data);
export const updateBrand = (id, data) => update("brands", id, data);
export const deleteBrand = (id)       => remove("brands", id);

// ── Users ─────────────────────────────────────────────────────────────────────
export const getUsers = () => getAll("users", "createdAt");

// ── Delivery Staff ────────────────────────────────────────────────────────────
export const getDeliveryStaff   = ()       => getAll("delivery_staff", "createdAt");
export const addDeliveryStaff   = (data)   => create("delivery_staff", data);
export const removeDeliveryStaff = (id)    => remove("delivery_staff", id);

// ── Admins ────────────────────────────────────────────────────────────────────
export const getAdmins   = ()         => getAll("admins", "createdAt");
export const addAdmin    = (email)    => create("admins", { email });
export const removeAdmin = (id)       => remove("admins", id);

// ── Referrals ─────────────────────────────────────────────────────────────────
export const getReferrals       = ()         => getAll("referrals", "createdAt");
export const createReferral     = (data)     => create("referrals", data);
export const updateReferral     = (id, data) => update("referrals", id, data);
export const deleteReferral     = (id)       => remove("referrals", id);

export const incrementReferralClick = async (code) => {
  const snap = await db.collection("referrals").where("code", "==", code).get();
  if (!snap.empty) {
    snap.docs[0].ref.update({
      totalClicks: firebase.firestore.FieldValue.increment(1),
      updatedAt:   firebase.firestore.FieldValue.serverTimestamp(),
    });
  }
};

export const getOrdersByReferralCode = async (code) => {
  const snap = await db.collection("orders").where("referralCode", "==", code).get();
  return snap.docs
    .map((d) => ({ id: d.id, ...d.data() }))
    .sort((a, b) => (b.createdAt?.toMillis?.() || 0) - (a.createdAt?.toMillis?.() || 0));
};

export const getReferralByCode = async (code) => {
  const snap = await db.collection("referrals").where("code", "==", code.toUpperCase()).get();
  if (snap.empty) return null;
  return { id: snap.docs[0].id, ...snap.docs[0].data() };
};

export const getReferralByUserId = async (userId) => {
  const snap = await db.collection("referrals").where("userId", "==", userId).get();
  if (snap.empty) return null;
  return { id: snap.docs[0].id, ...snap.docs[0].data() };
};

// ── Store Settings ────────────────────────────────────────────────────────────
const SETTINGS_DEFAULTS = { cardStyle: "standard", listingMode: "collections", productView: "inline" };

export const getStoreSettings = async () => {
  const snap = await db.collection("settings").doc("store").get();
  return snap.exists ? { ...SETTINGS_DEFAULTS, ...snap.data() } : SETTINGS_DEFAULTS;
};

export const updateStoreSettings = (data) =>
  db.collection("settings").doc("store").set(data, { merge: true });

// ── Orders ────────────────────────────────────────────────────────────────────
export const getOrders   = ()         => getAll("orders");
export const updateOrder = (id, data) => update("orders", id, data);

export const ORDER_STATUSES = ["Pending", "Confirmed", "Shipped", "Delivered", "Cancelled"];

export const createOrder = (data) => create("orders", { ...data, status: "Pending" });

export const getUserOrders = async (userId) => {
  const snap = await db.collection("orders")
    .where("userId", "==", userId)
    .get();
  return snap.docs
    .map((d) => ({ id: d.id, ...d.data() }))
    .sort((a, b) => (b.createdAt?.toMillis?.() || 0) - (a.createdAt?.toMillis?.() || 0));
};
