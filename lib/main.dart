// Dart handles order rules. The web layer draws the storefront and calls Supabase.
import 'dart:convert';
import 'dart:js_interop';
import 'shop.dart';

@JS('connectTea')
external void connectTea(JSFunction callback);

Cup readCup(Map m, List<Drink> catalog) => (
  drink: catalog[m['id'] as int],
  size: m['size'] as String,
  sugar: m['sugar'] as int,
  ice: m['ice'] as int,
  pearl: m['pearl'] as bool,
  jelly: m['jelly'] as bool,
);

String process(String request) {
  final data = jsonDecode(request) as Map;
  final catalog = <Drink>[
    for (var i = 0; i < menu.length; i++)
      (id: menu[i].id, name: menu[i].name, price: data['prices'][i] as int),
  ];
  int unit(Cup c) => price(c, pearlPrice: data['tc'] as int,
      jellyPrice: data['th'] as int);
  final cart = <Cup, int>{};
  for (final m in data['lines'] as List) {
    if (!add(cart, readCup(m, catalog), m['n'] as int)) {
      return jsonEncode({'error': 'Tối đa 20 ly cùng công thức.'});
    }
  }
  final sum = cart.entries.fold<int>(0, (s,e) => s + unit(e.key)*e.value);
  final discount = data['promo'] == true && sum >= 99000 ? 10000 : 0;
  return jsonEncode({
    'count': cups(cart), 'sum': sum, 'discount': discount,
    'due': sum - discount,
    'error': checkName(data['name']) ?? checkPhone(data['phone']) ?? '',
    'next': nextStep[data['status']],
    'unit': data['cup'] == null ? 0 : unit(readCup(data['cup'], catalog)),
  });
}

void main() {
  connectTea(((JSString input) => process(input.toDart).toJS).toJS);
}
