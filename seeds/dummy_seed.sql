  DROP TABLE IF EXISTS dummy_table;

  CREATE TABLE dummy_table (
    key INTEGER PRIMARY KEY AUTOINCREMENT,
    value TEXT
  ) STRICT;

  INSERT INTO dummy_table (key, value) VALUES
  (1, 'hello'),
  (2, 'world'),
  (3, 'dummy'),
  (4, 'data');
  