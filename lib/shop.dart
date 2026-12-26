typedef Drink = ({String id, String name, int price});
const menu = <Drink>[
  (id: 'OL', name: 'Trà sữa ô long', price: 29000),
  (id: 'MA', name: 'Matcha sữa tươi', price: 35000),
  (id: 'DA', name: 'Trà đào cam sả', price: 33000),
  (id: 'KM', name: 'Sữa khoai môn', price: 32000),
  (id: 'MD', name: 'Matcha dâu tươi', price: 42000),
  (id: 'DD', name: 'Sữa tươi đường đen', price: 36000),
  (id: 'XO', name: 'Trà xoài nhiệt đới', price: 37000),
  (id: 'CC', name: 'Ca cao kem muối', price: 39000),
  (id: 'VA', name: 'Trà vải hoa hồng', price: 35000),
];

List<Drink> search(String query) {
  final q = query.trim().toLowerCase();
  return menu.where((d) =>
      d.name.toLowerCase().contains(q)).toList();
}

String money(int n) {
  final digits = n.toString();
  final groups = RegExp(r'\B(?=(\d{3})+(?!\d))');
  return '${digits.replaceAll(groups, ".")} đ';
}

typedef Cup = ({
  Drink drink, String size, int sugar, int ice,
  bool pearl, bool jelly,
});

int price(Cup c, {int pearlPrice = 5000, int jellyPrice = 7000}) {
  final large = c.size == 'L' ? 5000 : 0;
  final pearl = c.pearl ? pearlPrice : 0;
  final jelly = c.jelly ? jellyPrice : 0;
  return c.drink.price + large + pearl + jelly;
}

String describe(Cup c) {
  final extras = [
    if (c.pearl) 'trân châu đen',
    if (c.jelly) 'thạch',
  ];
  final text = extras.isEmpty
      ? 'không món thêm' : extras.join(', ');
  return '${c.sugar}% đường, ${c.ice}% đá, $text';
}

typedef Cart = Map<Cup, int>;

int cups(Cart cart) =>
    cart.values.fold<int>(0, (sum, n) => sum + n);

int total(Cart cart) => cart.entries.fold<int>(
    0, (sum, e) => sum + price(e.key) * e.value);

bool add(Cart cart, Cup c, int qty) {
  final next = (cart[c] ?? 0) + qty;
  if (qty < 1 || next > 20) return false;
  cart[c] = next;
  return true;
}

void removeOne(Cart cart, Cup c) {
  final n = cart[c] ?? 0;
  if (n <= 1) {
    cart.remove(c);
  } else {
    cart[c] = n - 1;
  }
}

bool editOne(Cart cart, Cup old, Cup next) {
  if (!cart.containsKey(old)) return false;
  if (old == next) return true;
  if (!add(cart, next, 1)) return false;
  removeOne(cart, old);
  return true;
}

String? checkName(String? s) {
  if (s == null || s.trim().isEmpty) {
    return 'Vui lòng nhập tên người nhận.';
  }
  return null;
}

String? checkPhone(String? s) {
  final value = (s ?? '').replaceAll(' ', '');
  if (!RegExp(r'^0[0-9]{9}$').hasMatch(value)) {
    return 'Nhập 10 chữ số, bắt đầu bằng 0.';
  }
  return null;
}

class Ticket {
  final String id, customer, phone;
  final Cart lines;
  String status = 'new';

  Ticket(this.id, this.customer, this.phone, Cart cart)
      : lines = Map<Cup, int>.unmodifiable(cart);
}

const nextStep = {
  'new': 'making', 'making': 'ready', 'ready': 'done',
};
const labels = {
  'new': 'Chờ xác nhận', 'making': 'Đang pha',
  'ready': 'Sẵn sàng', 'done': 'Hoàn tất',
  'cancelled': 'Đã hủy',
};

bool advance(Ticket t, String expected) {
  final next = nextStep[expected];
  if (t.status != expected || next == null) return false;
  t.status = next;
  return true;
}
