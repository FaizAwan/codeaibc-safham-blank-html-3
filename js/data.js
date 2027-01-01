/* SHOPVERSE sample catalogue — demo data, editable from the admin dashboard. */
var SV = window.SV || {};
SV.CATS = ["Electronics", "Fashion", "Home", "Beauty", "Sports"];
SV.CURRENCY = "Rs.";
SV.ADMIN_EMAIL = "afham467436@gmail.com";
SV.WHATSAPP = "923488392260";
SV.img = function (seed) { return "https://picsum.photos/seed/" + seed + "/600/600"; };
SV.COUPONS = {
  SV10: { type: "percent", value: 10, min: 0, label: "10% off your order" },
  SAVE500: { type: "flat", value: 500, min: 3000, label: "Rs. 500 off orders above Rs. 3,000" }
};
SV.SEED_PRODUCTS = [
  { id: "p1", name: "Aurora Wireless Headphones", cat: "Electronics", price: 12999, oldPrice: 15999, stock: 14, rating: 4.6, featured: true, bestseller: true, desc: "Over-ear wireless headphones with active noise cancelling, 40-hour battery and fast USB-C charging. Comfortable memory-foam cups for long listening sessions.", seeds: ["svhp1", "svhp2", "svhp3"] },
  { id: "p2", name: "Pulse Smart Watch S2", cat: "Electronics", price: 8999, oldPrice: 0, stock: 8, rating: 4.4, featured: true, bestseller: true, desc: "AMOLED smartwatch with heart-rate and sleep tracking, GPS, and 7-day battery life. Water resistant to 50 metres.", seeds: ["svsw1", "svsw2", "svsw3"] },
  { id: "p3", name: "Nimbus Running Shoes", cat: "Sports", price: 5499, oldPrice: 6999, stock: 22, rating: 4.5, featured: true, bestseller: false, desc: "Lightweight breathable running shoes with responsive cushioning and a grippy rubber outsole for road and track.", seeds: ["svrs1", "svrs2", "svrs3"] },
  { id: "p4", name: "Terra Leather Backpack", cat: "Fashion", price: 4299, oldPrice: 0, stock: 11, rating: 4.7, featured: true, bestseller: true, desc: "Full-grain leather backpack with padded 15-inch laptop sleeve, water-resistant lining and brass hardware.", seeds: ["svbp1", "svbp2", "svbp3"] },
  { id: "p5", name: "Lumen Desk Lamp", cat: "Home", price: 2799, oldPrice: 3499, stock: 30, rating: 4.3, featured: false, bestseller: false, desc: "Minimalist LED desk lamp with touch dimming, three colour temperatures and a USB charging port in the base.", seeds: ["svdl1", "svdl2", "svdl3"] },
  { id: "p6", name: "Bloom Skincare Set", cat: "Beauty", price: 3899, oldPrice: 0, stock: 17, rating: 4.8, featured: true, bestseller: false, desc: "A three-step routine: gentle cleanser, vitamin-C serum and moisturiser. Suitable for all skin types, dermatologist tested.", seeds: ["svsk1", "svsk2", "svsk3"] },
  { id: "p7", name: "Summit Yoga Mat", cat: "Sports", price: 2199, oldPrice: 2899, stock: 25, rating: 4.2, featured: false, bestseller: true, desc: "6 mm non-slip yoga mat with alignment lines and a carry strap. Made from durable, easy-clean TPE.", seeds: ["svym1", "svym2", "svym3"] },
  { id: "p8", name: "Echo Bluetooth Speaker", cat: "Electronics", price: 3499, oldPrice: 4499, stock: 0, rating: 4.1, featured: false, bestseller: true, desc: "Compact portable speaker with 360-degree sound, 12-hour battery and IPX7 waterproofing for poolside and outdoor use.", seeds: ["svbs1", "svbs2", "svbs3"] },
  { id: "p9", name: "Meridian Sunglasses", cat: "Fashion", price: 1899, oldPrice: 0, stock: 19, rating: 4.0, featured: false, bestseller: false, desc: "Polarised UV400 lenses in a lightweight acetate frame. Comes with a hard case and cleaning cloth.", seeds: ["svsg1", "svsg2", "svsg3"] },
  { id: "p10", name: "Haven Ceramic Dinner Set", cat: "Home", price: 6599, oldPrice: 7999, stock: 9, rating: 4.6, featured: true, bestseller: false, desc: "16-piece stoneware dinner set with a matte reactive glaze. Microwave and dishwasher safe.", seeds: ["svds1", "svds2", "svds3"] },
  { id: "p11", name: "Velvet Matte Lipstick", cat: "Beauty", price: 1299, oldPrice: 0, stock: 40, rating: 4.4, featured: false, bestseller: true, desc: "Long-wear velvet matte lipstick with shea butter. Available in six shades; this listing is the signature red.", seeds: ["svlp1", "svlp2", "svlp3"] },
  { id: "p12", name: "Trail Insulated Bottle", cat: "Sports", price: 1699, oldPrice: 2199, stock: 33, rating: 4.5, featured: false, bestseller: true, desc: "750 ml double-wall stainless steel bottle. Keeps drinks cold for 24 hours or hot for 12. Leak-proof flip lid.", seeds: ["svwb1", "svwb2", "svwb3"] }
];