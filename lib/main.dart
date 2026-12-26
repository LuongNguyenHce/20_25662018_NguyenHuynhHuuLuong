import 'package:flutter/material.dart';
import 'shop.dart';

void main() => runApp(MaterialApp(
  title: 'Trà Mây',
  debugShowCheckedModeBanner: false,
  theme: ThemeData(colorSchemeSeed: const Color(0xFF185040)),
  home: const ShopPage(),
));

class ShopPage extends StatefulWidget {
  const ShopPage({super.key});
  @override
  State<ShopPage> createState() => _ShopPageState();
}

class _ShopPageState extends State<ShopPage> {

  final Cart cart = {};
  final tickets = <Ticket>[];
  final form = GlobalKey<FormState>();
  String query = '', customer = '', phone = '';
  int tab = 0;

  void notice(String text) {
    ScaffoldMessenger.of(context)
      ..hideCurrentSnackBar()
      ..showSnackBar(SnackBar(content: Text(text)));
  }

  Widget catalog() {
    final results = search(query);
    return Column(children: [
      TextField(
        decoration: const InputDecoration(
          labelText: 'Tìm theo tên món',
          prefixIcon: Icon(Icons.search),
        ),
        onChanged: (s) => setState(() => query = s),
      ),
      if (results.isEmpty) const Text('Không tìm thấy món'),
      for (final d in results) drinkTile(d),
    ]);
  }

  Widget drinkTile(Drink d) => Card(
    child: ListTile(
      title: Text(d.name),
      subtitle: Text('Từ ${money(d.price)}'),
      trailing: const Icon(Icons.add_circle_outline),
      onTap: () => configure(d),
    ),
  );

  Future<void> configure(Drink d, [Cup? old]) async {
    var size = old?.size ?? 'M';
    var sugar = old?.sugar ?? 50;
    var ice = old?.ice ?? 100;
    var pearl = old?.pearl ?? false;
    var jelly = old?.jelly ?? false;
    var qty = 1;

    await showDialog<void>(
      context: context,
      builder: (ctx) => StatefulBuilder(
        builder: (ctx, update) {

          final cup = (
            drink: d, size: size, sugar: sugar,
            ice: ice, pearl: pearl, jelly: jelly,
          );
          final amount = money(qty * price(cup));

          return AlertDialog(
            title: Text(d.name),
            content: SingleChildScrollView(
              child: Column(mainAxisSize: MainAxisSize.min,
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [

                  Wrap(children: [
                    for (final s in ['M', 'L'])
                      ChoiceChip(
                        label: Text(s == 'L' ? 'L +5.000 đ' : 'M'),
                        selected: size == s,
                        onSelected: (_) => update(() => size = s),
                      ),
                  ]),

                  const Text('Lượng đường'),
                  levels([0, 30, 50, 70, 100], sugar,
                      (v) => update(() => sugar = v)),
                  const Text('Lượng đá'),
                  levels([0, 50, 100], ice,
                      (v) => update(() => ice = v)),

                  FilterChip(
                    label: const Text('Trân châu đen +5.000 đ'),
                    selected: pearl,
                    onSelected: (v) => update(() => pearl = v),
                  ),
                  FilterChip(
                    label: const Text('Thạch +7.000 đ'),
                    selected: jelly,
                    onSelected: (v) => update(() => jelly = v),
                  ),

                  if (old == null) Row(
                    mainAxisSize: MainAxisSize.min,
                    children: [
                      IconButton(icon: const Icon(Icons.remove),
                        onPressed: qty > 1
                            ? () => update(() => qty--) : null),
                      Text('$qty'),
                      IconButton(icon: const Icon(Icons.add),
                        onPressed: qty < 20
                            ? () => update(() => qty++) : null),
                    ],
                  ),

                ],
              ),
            ),
            actions: [
              TextButton(onPressed: () => Navigator.pop(ctx),
                  child: const Text('Quay lại')),
              FilledButton(
                onPressed: () {

                  final ok = old == null
                      ? add(cart, cup, qty)
                      : editOne(cart, old, cup);
                  Navigator.pop(ctx);
                  if (!ok) {
                    notice('Tối đa 20 ly cùng công thức.');
                    return;
                  }
                  setState(() {});

                },
                child: Text(old == null
                    ? 'Thêm vào giỏ  $amount' : 'Sửa 1 ly  $amount'),
              ),
            ],
          );
        },
      ),
    );
  }

  Widget levels(List<int> values, int current,
      ValueChanged<int> change) => Wrap(children: [
    for (final n in values)
      ChoiceChip(
        label: Text('$n%'), selected: n == current,
        onSelected: (_) => change(n),
      ),
  ]);

  Widget line(Cup c, int n) => ListTile(
    title: Text('$n × ${c.drink.name} · ${c.size}'),
    subtitle: Text(describe(c)),
    trailing: Text(money(n * price(c))),
  );

  Widget controls(Cup c) => Wrap(children: [
    TextButton(onPressed: () => configure(c.drink, c),
        child: const Text('Sửa 1 ly')),
    IconButton(icon: const Icon(Icons.remove),
        onPressed: () => setState(() => removeOne(cart, c))),
    IconButton(icon: const Icon(Icons.add),
        onPressed: () {
          if (add(cart, c, 1)) {
            setState(() {});
          } else {
            notice('Tối đa 20 ly cùng công thức.');
          }
        }),
    TextButton(onPressed: () => setState(() { cart.remove(c); }),
        child: const Text('Xóa dòng')),
  ]);

  Widget checkout() {
    if (cart.isEmpty) return const Text('Giỏ hàng đang trống.');
    return Form(key: form, child: Column(children: [
      for (final e in cart.entries) ...[
        line(e.key, e.value), controls(e.key),
      ],
      Text('${cups(cart)} ly   ${money(total(cart))}'),

      TextFormField(
        decoration: const InputDecoration(labelText: 'Tên người nhận'),
        validator: checkName,
        onSaved: (s) => customer = s!.trim(),
      ),
      TextFormField(
        decoration: const InputDecoration(labelText: 'Số điện thoại'),
        validator: checkPhone,
        onSaved: (s) => phone = s!.replaceAll(' ', ''),
      ),

      const SizedBox(height: 16),
      FilledButton(onPressed: submit,
          child: const Text('Xác nhận đặt đơn')),
    ]));
  }

  void submit() {
    final state = form.currentState;
    if (cart.isEmpty || state == null || !state.validate()) return;
    state.save();
    final number = (tickets.length + 28).toString().padLeft(3, '0');
    final ticket = Ticket('TM$number', customer, phone, cart);
    setState(() {
      tickets.insert(0, ticket);
      cart.clear();
      tab = 2;
    });
  }

  Widget receipt(Ticket ticket) {
    final current = ticket.status;
    return Card(child: Column(children: [
      ListTile(
        title: Text('${ticket.id}   ${ticket.customer}'),
        subtitle: Text(labels[current]!),
      ),
      for (final e in ticket.lines.entries) line(e.key, e.value),
      Text('Thu tại quầy   ${money(total(ticket.lines))}'),

      if (nextStep.containsKey(current))
        FilledButton(
          onPressed: () => setState(() {
            advance(ticket, current);
          }),
          child: Text('Chuyển sang ${labels[nextStep[current]]}'),
        ),

      if (current == 'new')
        TextButton(onPressed: () => setState(() {
          if (ticket.status == 'new') ticket.status = 'cancelled';
        }), child: const Text('Hủy đơn')),
    ]));
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Trà Mây')),
      body: Center(child: ConstrainedBox(
        constraints: const BoxConstraints(maxWidth: 760),
        child: ListView(padding: const EdgeInsets.all(16), children: [
          if (tab == 0) catalog(),
          if (tab == 1) checkout(),
          if (tab == 2 && tickets.isEmpty) const Text('Chưa có đơn.'),
          if (tab == 2) for (final t in tickets) receipt(t),
        ]),
      )),

      bottomNavigationBar: NavigationBar(
        selectedIndex: tab,
        onDestinationSelected: (i) => setState(() => tab = i),
        destinations: [
          const NavigationDestination(
              icon: Icon(Icons.local_cafe), label: 'Thực đơn'),
          NavigationDestination(icon: const Icon(Icons.shopping_cart),
              label: 'Giỏ (${cups(cart)})'),
          const NavigationDestination(
              icon: Icon(Icons.receipt), label: 'Quầy'),
        ],
      ),

    );
  }
}
