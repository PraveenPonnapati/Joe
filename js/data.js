// Edit this file to change your business details, products and prices.
const CONFIG = {
  whatsappNumber: "",   // e.g. "91XXXXXXXXXX". Empty = preview mode, nothing is sent.
  phone: "",
  email: "",
  social: { Instagram: "", Facebook: "" },
  deliveryCharge: 60,   // sample value, in rupees
  leadDays: 2,          // sample value: earliest date is today + this many days
  timeSlots: ["10 am - 1 pm", "1 pm - 4 pm", "4 pm - 7 pm"] // sample slots
};

const IMG = (id) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=800&q=75`;

// SAMPLE products and prices. Replace with your real menu and photos.
const PRODUCTS = [
  { id: "chocolate-cake", name: "Chocolate celebration cake", category: "cakes", image: IMG("1578985545062-69928b1d9587"), description: "Layered chocolate cake for birthdays and milestones.", sizes: [["500 g", 550], ["1 kg", 1000]], message: true, available: true },
  { id: "custom-theme-cake", name: "Decorated theme cake", category: "cakes", image: IMG("1558301211-0d8c8dbee6ec"), description: "A decorated cake with your choice of message.", sizes: [["1 kg", 1400], ["2 kg", 2600]], message: true, available: true },
  { id: "vanilla-cupcakes", name: "Vanilla cupcakes", category: "cupcakes", image: IMG("1486427944299-d1955d23e34d"), description: "Fluffy cupcakes, pretty and made for sharing.", sizes: [["Box of 6", 360], ["Box of 12", 680]], available: true },
  { id: "choco-chip-cookies", name: "Choco chip cookies", category: "cookies", image: IMG("1499636136210-6f4ee915583e"), description: "Comforting classics for snack time.", sizes: [["250 g", 220], ["500 g", 420]], available: true },
  { id: "fudge-brownies", name: "Fudge brownies", category: "brownies", image: IMG("1606313564200-e75d5e30476c"), description: "Rich, chocolatey squares.", sizes: [["Box of 4", 320], ["Box of 9", 650]], available: true },
  { id: "berry-dessert", name: "Berry dessert cups", category: "other", image: IMG("1488477181946-6428a0291777"), description: "Creamy dessert topped with fresh berries.", sizes: [["Set of 4", 400]], available: true },
  { id: "pastries", name: "Fresh pastry box", category: "other", image: IMG("1555507036-ab1f4038808a"), description: "An assortment of freshly baked pastries.", sizes: [["Box of 6", 480]], available: false }
];

// Headlines that scroll across the top. Only list things that are true for your bakery.
const NEWS = [
  "Celebrating something? Design your party cake in the magic oven",
  "Fresh idea: pistachio frosting on a chocolate sponge",
  "Five cherries are hiding around the shop. Can you find them all?",
  "Cakes, cupcakes, cookies and brownies on the counter",
  "Online ordering is opening soon in Hyderabad"
];

// Background photos, shown one after another: cake, brownies, cookies.
// To use your own, put them in the assets folder and write e.g. "assets/cake.jpg".
const BACKGROUNDS = [
  IMG("1578985545062-69928b1d9587"),
  IMG("1606313564200-e75d5e30476c"),
  IMG("1499636136210-6f4ee915583e")
];
