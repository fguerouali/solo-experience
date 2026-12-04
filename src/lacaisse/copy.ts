import type { Lang } from "../i18n/translations";

type Fn = (v: string) => string;

export type OrderCopy = {
  add: string;
  onSiteOnly: string;
  loadingMenu: string;
  menuError: string;
  cart: string;
  openCart: string;
  emptyCart: string;
  checkout: string;
  close: string;
  back: string;
  remove: string;
  less: string;
  more: string;
  notePlaceholder: string;
  subtotal: string;
  deliveryFee: string;
  freeDelivery: string;
  discount: string;
  total: string;
  minimum: Fn;
  required: string;
  optional: string;
  upTo: Fn;
  comment: string;
  addFor: Fn;
  chooseDrink: string;
  dips: string;
  loginTitle: string;
  registerTitle: string;
  verifyTitle: string;
  loginLead: string;
  phone: string;
  password: string;
  name: string;
  email: string;
  confirmPassword: string;
  login: string;
  register: string;
  noAccount: string;
  haveAccount: string;
  otpSent: Fn;
  code: string;
  verify: string;
  logout: string;
  hello: Fn;
  passwordsDiffer: string;
  invalidPhone: string;
  addressTitle: string;
  useLocation: string;
  searchAddress: string;
  search: string;
  quartier: string;
  details: string;
  outOfZone: string;
  checking: string;
  deliverable: Fn;
  changeAddress: string;
  paymentTitle: string;
  cash: string;
  card: string;
  promoCode: string;
  apply: string;
  placeOrder: Fn;
  placing: string;
  orderPlaced: string;
  orderNumber: Fn;
  status: string;
  newOrder: string;
  error: string;
  testMode: string;
  deliveryOnly: string;
};

const fr: OrderCopy = {
  add: "Ajouter",
  onSiteOnly: "Sur place uniquement",
  loadingMenu: "Chargement…",
  menuError: "Commande en ligne indisponible",
  cart: "Panier",
  openCart: "Ouvrir le panier",
  emptyCart: "Votre panier est vide.",
  checkout: "Commander",
  close: "Fermer",
  back: "Retour",
  remove: "Retirer",
  less: "Moins",
  more: "Plus",
  notePlaceholder: "Une précision pour la cuisine ?",
  subtotal: "Sous-total",
  deliveryFee: "Livraison",
  freeDelivery: "Offerte",
  discount: "Réduction",
  total: "Total",
  minimum: (v) => `Minimum de commande : ${v}`,
  required: "Obligatoire",
  optional: "Facultatif",
  upTo: (v) => `Jusqu'à ${v}`,
  comment: "Commentaire (sans oignons…)",
  addFor: (v) => `Ajouter · ${v}`,
  chooseDrink: "Choisissez votre boisson",
  dips: "Dips pour les croûtes",
  loginTitle: "Connexion",
  registerTitle: "Créer un compte",
  verifyTitle: "Code de vérification",
  loginLead: "Connectez-vous pour envoyer votre commande au restaurant.",
  phone: "Téléphone",
  password: "Mot de passe",
  name: "Nom complet",
  email: "E-mail",
  confirmPassword: "Confirmer le mot de passe",
  login: "Se connecter",
  register: "Créer mon compte",
  noAccount: "Pas encore de compte ? Créer un compte",
  haveAccount: "Déjà un compte ? Se connecter",
  otpSent: (v) => `Nous avons envoyé un code à 4 chiffres par ${v}.`,
  code: "Code",
  verify: "Vérifier",
  logout: "Se déconnecter",
  hello: (v) => `Bonjour ${v}`,
  passwordsDiffer: "Les mots de passe ne correspondent pas.",
  invalidPhone: "Numéro de téléphone invalide.",
  addressTitle: "Adresse de livraison",
  useLocation: "Utiliser ma position",
  searchAddress: "Rechercher une adresse",
  search: "Rechercher",
  quartier: "Quartier",
  details: "Étage, porte, digicode…",
  outOfZone: "Désolé, cette adresse est hors de notre zone de livraison.",
  checking: "Vérification…",
  deliverable: (v) => `Livraison possible · ${v}`,
  changeAddress: "Modifier",
  paymentTitle: "Paiement",
  cash: "Espèces à la livraison",
  card: "Carte bancaire",
  promoCode: "Code promo",
  apply: "Appliquer",
  placeOrder: (v) => `Envoyer la commande · ${v}`,
  placing: "Envoi…",
  orderPlaced: "Commande envoyée",
  orderNumber: (v) => `Commande n° ${v}`,
  status: "Statut",
  newOrder: "Nouvelle commande",
  error: "Une erreur est survenue. Réessayez.",
  testMode: "Mode test — rien n'est envoyé à la caisse",
  deliveryOnly: "Livraison uniquement",
};

const en: OrderCopy = {
  ...fr,
  add: "Add",
  onSiteOnly: "In-restaurant only",
  loadingMenu: "Loading…",
  menuError: "Online ordering unavailable",
  cart: "Cart",
  openCart: "Open cart",
  emptyCart: "Your cart is empty.",
  checkout: "Checkout",
  close: "Close",
  back: "Back",
  remove: "Remove",
  less: "Less",
  more: "More",
  notePlaceholder: "Anything for the kitchen?",
  subtotal: "Subtotal",
  deliveryFee: "Delivery",
  freeDelivery: "Free",
  discount: "Discount",
  minimum: (v) => `Minimum order: ${v}`,
  required: "Required",
  optional: "Optional",
  upTo: (v) => `Up to ${v}`,
  comment: "Comment (no onions…)",
  addFor: (v) => `Add · ${v}`,
  chooseDrink: "Choose your drink",
  dips: "Crust dips",
  loginTitle: "Sign in",
  registerTitle: "Create an account",
  verifyTitle: "Verification code",
  loginLead: "Sign in to send your order to the restaurant.",
  phone: "Phone",
  password: "Password",
  name: "Full name",
  email: "Email",
  confirmPassword: "Confirm password",
  login: "Sign in",
  register: "Create my account",
  noAccount: "No account yet? Create one",
  haveAccount: "Already have an account? Sign in",
  otpSent: (v) => `We sent a 4-digit code via ${v}.`,
  code: "Code",
  verify: "Verify",
  logout: "Sign out",
  hello: (v) => `Hello ${v}`,
  passwordsDiffer: "Passwords do not match.",
  invalidPhone: "Invalid phone number.",
  addressTitle: "Delivery address",
  useLocation: "Use my location",
  searchAddress: "Search an address",
  search: "Search",
  quartier: "Neighbourhood",
  details: "Floor, door, code…",
  outOfZone: "Sorry, this address is outside our delivery area.",
  checking: "Checking…",
  deliverable: (v) => `We deliver here · ${v}`,
  changeAddress: "Change",
  paymentTitle: "Payment",
  cash: "Cash on delivery",
  card: "Card",
  promoCode: "Promo code",
  apply: "Apply",
  placeOrder: (v) => `Send order · ${v}`,
  placing: "Sending…",
  orderPlaced: "Order sent",
  orderNumber: (v) => `Order #${v}`,
  status: "Status",
  newOrder: "New order",
  error: "Something went wrong. Please try again.",
  testMode: "Test mode — nothing is sent to the till",
  deliveryOnly: "Delivery only",
};

const es: OrderCopy = {
  ...en,
  add: "Añadir",
  onSiteOnly: "Solo en el local",
  cart: "Cesta",
  openCart: "Abrir la cesta",
  emptyCart: "Tu cesta está vacía.",
  checkout: "Pedir",
  close: "Cerrar",
  back: "Volver",
  remove: "Quitar",
  subtotal: "Subtotal",
  deliveryFee: "Envío",
  freeDelivery: "Gratis",
  discount: "Descuento",
  required: "Obligatorio",
  optional: "Opcional",
  upTo: (v) => `Hasta ${v}`,
  addFor: (v) => `Añadir · ${v}`,
  loginTitle: "Iniciar sesión",
  registerTitle: "Crear una cuenta",
  phone: "Teléfono",
  password: "Contraseña",
  name: "Nombre completo",
  login: "Entrar",
  register: "Crear mi cuenta",
  addressTitle: "Dirección de entrega",
  useLocation: "Usar mi ubicación",
  paymentTitle: "Pago",
  cash: "Efectivo a la entrega",
  card: "Tarjeta",
  placeOrder: (v) => `Enviar pedido · ${v}`,
  orderPlaced: "Pedido enviado",
  orderNumber: (v) => `Pedido n.º ${v}`,
  newOrder: "Nuevo pedido",
};

const it: OrderCopy = {
  ...en,
  add: "Aggiungi",
  onSiteOnly: "Solo al ristorante",
  cart: "Carrello",
  openCart: "Apri il carrello",
  emptyCart: "Il carrello è vuoto.",
  checkout: "Ordina",
  close: "Chiudi",
  back: "Indietro",
  remove: "Rimuovi",
  subtotal: "Subtotale",
  deliveryFee: "Consegna",
  freeDelivery: "Gratis",
  discount: "Sconto",
  required: "Obbligatorio",
  optional: "Facoltativo",
  upTo: (v) => `Fino a ${v}`,
  addFor: (v) => `Aggiungi · ${v}`,
  loginTitle: "Accedi",
  registerTitle: "Crea un account",
  phone: "Telefono",
  password: "Password",
  name: "Nome completo",
  login: "Accedi",
  register: "Crea il mio account",
  addressTitle: "Indirizzo di consegna",
  useLocation: "Usa la mia posizione",
  paymentTitle: "Pagamento",
  cash: "Contanti alla consegna",
  card: "Carta",
  placeOrder: (v) => `Invia l'ordine · ${v}`,
  orderPlaced: "Ordine inviato",
  orderNumber: (v) => `Ordine n. ${v}`,
  newOrder: "Nuovo ordine",
};

const ar: OrderCopy = {
  ...fr,
  add: "أضف",
  onSiteOnly: "في المطعم فقط",
  loadingMenu: "جارٍ التحميل…",
  menuError: "الطلب عبر الإنترنت غير متاح",
  cart: "السلة",
  openCart: "فتح السلة",
  emptyCart: "سلتك فارغة.",
  checkout: "اطلب",
  close: "إغلاق",
  back: "رجوع",
  remove: "حذف",
  notePlaceholder: "ملاحظة للمطبخ؟",
  subtotal: "المجموع الفرعي",
  deliveryFee: "التوصيل",
  freeDelivery: "مجاني",
  discount: "خصم",
  total: "المجموع",
  minimum: (v) => `الحد الأدنى للطلب: ${v}`,
  required: "إلزامي",
  optional: "اختياري",
  upTo: (v) => `حتى ${v}`,
  comment: "تعليق",
  addFor: (v) => `أضف · ${v}`,
  chooseDrink: "اختر مشروبك",
  dips: "صلصات للحواف",
  loginTitle: "تسجيل الدخول",
  registerTitle: "إنشاء حساب",
  verifyTitle: "رمز التحقق",
  loginLead: "سجّل الدخول لإرسال طلبك إلى المطعم.",
  phone: "الهاتف",
  password: "كلمة المرور",
  name: "الاسم الكامل",
  email: "البريد الإلكتروني",
  confirmPassword: "تأكيد كلمة المرور",
  login: "دخول",
  register: "إنشاء حسابي",
  noAccount: "ليس لديك حساب؟ أنشئ حساباً",
  haveAccount: "لديك حساب؟ سجّل الدخول",
  otpSent: (v) => `أرسلنا رمزاً من 4 أرقام عبر ${v}.`,
  code: "الرمز",
  verify: "تحقق",
  logout: "تسجيل الخروج",
  hello: (v) => `مرحباً ${v}`,
  addressTitle: "عنوان التوصيل",
  useLocation: "استخدم موقعي",
  searchAddress: "ابحث عن عنوان",
  search: "بحث",
  quartier: "الحي",
  details: "الطابق، الباب…",
  outOfZone: "عذراً، هذا العنوان خارج منطقة التوصيل.",
  checking: "جارٍ التحقق…",
  deliverable: (v) => `التوصيل متاح · ${v}`,
  changeAddress: "تعديل",
  paymentTitle: "الدفع",
  cash: "نقداً عند التسليم",
  card: "بطاقة بنكية",
  promoCode: "رمز الخصم",
  apply: "تطبيق",
  placeOrder: (v) => `إرسال الطلب · ${v}`,
  placing: "جارٍ الإرسال…",
  orderPlaced: "تم إرسال الطلب",
  orderNumber: (v) => `الطلب رقم ${v}`,
  status: "الحالة",
  newOrder: "طلب جديد",
  error: "حدث خطأ. حاول مرة أخرى.",
  testMode: "وضع الاختبار — لا يُرسل شيء إلى الصندوق",
  deliveryOnly: "التوصيل فقط",
};

export const orderCopy: Record<Lang, OrderCopy> = { fr, en, es, it, ar };
