import 'package:flutter_test/flutter_test.dart';
import 'package:tra_may/shop.dart';

void main() {

  Cup large(int sugar) => (
    drink: menu.first, size: 'L', sugar: sugar, ice: 50,
    pearl: true, jelly: false,
  );
  final medium = (
    drink: menu.first, size: 'M', sugar: 30, ice: 100,
    pearl: false, jelly: false,
  );

  test('Gộp hai ly lớn và giữ riêng ly vừa', () {
    final Cart cart = {};
    add(cart, large(50), 1);
    add(cart, large(50), 1);
    add(cart, medium, 1);
    expect(cart.length, 2);
    expect(cups(cart), 3);
    expect(total(cart), 107000);
  });

  test('Đổi đường cho một ly', () {
    final Cart cart = {large(50): 2, medium: 1};
    expect(editOne(cart, large(50), large(30)), isTrue);
    expect(cart.length, 3);
    expect(cart[large(50)], 1);
    expect(cart[large(30)], 1);
    expect(total(cart), 107000);
  });

  test('Dòng mới đã có 20 ly', () {
    final Cart cart = {large(50): 1, large(30): 20};
    expect(editOne(cart, large(50), large(30)), isFalse);
    expect(cart[large(50)], 1);
    expect(cart[large(30)], 20);
  });

  test('Xóa giỏ sau khi đặt', () {
    final Cart cart = {large(50): 2, medium: 1};
    final t = Ticket('TM028', 'An', '0000000000', cart);
    cart.clear();
    expect(total(t.lines), 107000);
    expect(advance(t, 'new'), isTrue);
    expect(advance(t, 'new'), isFalse);
  });

  test('Tìm kiếm', () {
    expect(search('  Ô LONG  ').single.id, 'OL');
    expect(search('cà phê'), isEmpty);
    expect(search(''), hasLength(3));
  });

  test('Bỏ ly cuối', () {
    final Cart cart = {medium: 1};
    removeOne(cart, medium);
    expect(cart, isEmpty);
  });

  test('Tên và số điện thoại', () {
    expect(checkName('   '), isNotNull);
    expect(checkPhone('123'), isNotNull);
    expect(checkPhone('0000 000 000'), isNull);
    expect(checkName('An'), isNull);
  });

  test('Định dạng giá', () {
    expect(money(107000), '107.000 đ');
    expect(money(1200000), '1.200.000 đ');
  });
}
