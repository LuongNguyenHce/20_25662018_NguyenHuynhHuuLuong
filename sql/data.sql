INSERT INTO drinks VALUES
  ('OL', 'Trà sữa ô long', 29000, 1),
  ('MA', 'Matcha sữa tươi', 35000, 1),
  ('KM', 'Sữa khoai môn', 32000, 1);
INSERT INTO extras VALUES
  ('TC', 'Trân châu đen', 5000, 1),
  ('TH', 'Thạch', 7000, 1);
INSERT INTO orders VALUES
  ('TM028', 'R28', 'An', '09XXXXXX28',
   '2026-12-26 14:12', 'new');
INSERT INTO items VALUES
  (1, 'TM028', 'OL', 'L', 50, 50, 2, 39000),
  (2, 'TM028', 'OL', 'M', 30, 100, 1, 29000);
INSERT INTO item_extras VALUES (1, 'TC');
