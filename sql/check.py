import sqlite3
from pathlib import Path
def query(cmd):
 return conn.execute(cmd).fetchall()
def check(name,got,expect):
 assert got==expect,(name,got,expect)
 print(name,'OK',got)
def reject(name,sql):
 try:conn.execute(sql)
 except sqlite3.IntegrityError as e:
  print(name,'REJECTED',e);return
 raise AssertionError(name)
conn=sqlite3.connect(':memory:',isolation_level=None)
print(sqlite3.sqlite_version)
conn.executescript(Path(__file__).with_name('schema.sql').read_text()+Path(__file__).with_name('data.sql').read_text())
assert query('pragma foreign_keys')==[(1,)]
print('Thực đơn',query('SELECT name, price_m FROM drinks WHERE active = 1 ORDER BY price_m'))
print('Chi tiết đơn',query("SELECT size, sugar, ice, qty, unit_price, qty * unit_price AS amount FROM items WHERE order_id = 'TM028' ORDER BY id"))
summary="SELECT COUNT(*), SUM(qty), SUM(qty*unit_price) FROM items WHERE order_id='TM028'"
check('DB01',query(summary),[(2,3,107000)])
reject('DB02',"UPDATE items SET qty=0 WHERE id=1")
reject('DB03',"UPDATE items SET sugar=40 WHERE id=1")
reject('DB04',"INSERT INTO item_extras VALUES(1,'TC')")
reject('DB05',"INSERT INTO item_extras VALUES(99,'TH')")
reject('DB06',"INSERT INTO orders VALUES('TM029','R28','An','09XXXXXX28','2026-12-26 14:12','new')")
conn.execute("UPDATE drinks SET price_m=31000 WHERE id='OL'")
check('DB07',query(summary),[(2,3,107000)])
conn.execute('BEGIN')
conn.execute("INSERT INTO orders VALUES('TM030','R30','An','09XXXXXX28','2026-12-26 14:12','new')")
reject('DB08',"INSERT INTO items VALUES(3,'TM030','OL','M',30,100,21,31000)")
conn.execute('ROLLBACK')
check('DB08',query("SELECT count(*) FROM orders WHERE id='TM030'"),[(0,)])
cmd="UPDATE orders SET status='making' WHERE id='TM028' AND status='new'"
check('DB09',[conn.execute(cmd).rowcount for _ in range(2)],[1,0])
conn.execute("INSERT INTO item_extras VALUES (1,'TH')")
conn.execute("UPDATE items SET unit_price=46000 WHERE id=1")
print('Sau phép nối',query("SELECT i.id, x.extra_id, i.qty * i.unit_price AS amount FROM items AS i LEFT JOIN item_extras AS x ON x.item_id = i.id WHERE order_id = 'TM028' ORDER BY i.id, x.extra_id"))
bad="SELECT SUM(qty*unit_price) FROM items AS i LEFT JOIN item_extras AS x ON x.item_id=i.id WHERE order_id='TM028'"
check('DB10',(query(bad),query(summary)), ([(213000,)],[(2,3,121000)]))
