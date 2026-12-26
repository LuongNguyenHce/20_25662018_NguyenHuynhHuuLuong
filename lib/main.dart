// Dart handles order rules. The web layer draws the storefront and stores local data.
import 'dart:convert';
import 'dart:js_interop';
import 'shop.dart';

@JS('connectTea')
external void connectTea(JSFunction callback);

Cup readCup(Map m) => (
  drink: menu[m['id'] as int],
  size: m['size'] as String,
  sugar: m['sugar'] as int,
  ice: m['ice'] as int,
  pearl: m['pearl'] as bool,
  jelly: m['jelly'] as bool,
);

String process(String request) {
  final data = jsonDecode(request) as Map;
  final cart = <Cup, int>{};
  for (final m in data['lines'] as List) {
    if (!add(cart, readCup(m), m['n'] as int)) {
      return jsonEncode({'error': 'Tối đa 20 ly cùng công thức.'});
    }
  }
  final sum = total(cart);
  final discount = data['promo'] == true && sum >= 99000 ? 10000 : 0;
  return jsonEncode({
    'count': cups(cart), 'sum': sum, 'discount': discount,
    'due': sum - discount,
    'error': checkName(data['name']) ?? checkPhone(data['phone']) ?? '',
    'next': nextStep[data['status']],
    'unit': data['cup'] == null ? 0 : price(readCup(data['cup'])),
  });
}

void main() {
  connectTea(((JSString input) => process(input.toDart).toJS).toJS);
}
