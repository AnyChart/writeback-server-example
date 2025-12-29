-- Drop existing table if it exists
DROP TABLE IF EXISTS employees;

-- Create the table with AUTOINCREMENT on the primary key
CREATE TABLE employees (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  Region TEXT,
  Director TEXT,
  Salary INTEGER,
  HiredDate TEXT,
  FiredDate TEXT
) STRICT;

-- Insert data 
INSERT INTO employees (id, Region, Director, Salary, HiredDate, FiredDate) VALUES
(1, 'Asia', 'Mori Tanaka', 249000, '2018-02-15T18:06:32.000Z', '2019-01-03T17:04:13.000Z'),
(2, 'Asia', 'Mei Chen', 248000, '2019-07-03T11:25:32.000Z', '2022-01-07T11:25:49.000Z'),
(3, 'Asia', 'Dinesh Kapoor', 350000, '2022-02-19T11:26:06.000Z', NULL),
(4, 'Australia and Oceania', 'Lachlan Smith', 243000, '2018-02-02T13:03:05.000Z', '2019-03-12T13:03:30.000Z'),
(5, 'Australia and Oceania', 'Chloe Wilson', 2460000, '2019-05-15T17:07:42.000Z', '2022-04-12T17:07:55.000Z'),
(6, 'Australia and Oceania', 'James Tui', 251000, '2023-06-11T11:27:18.000Z', NULL),
(7, 'Central America and the Caribbean', 'Juan Rodriguez', 242000, '2018-01-11T11:27:07.000Z', '2022-06-04T21:00:00.000Z'),
(8, 'Central America and the Caribbean', 'Carla Hernández', 98000, '2022-07-04T21:00:00.000Z', NULL),
(9, 'Europe', 'Anna Müller', 244000, '2018-01-11T11:27:07.000Z', '2019-07-09T21:00:00.000Z'),
(10, 'Europe', 'Pierre Dubois', 248000, '2019-07-20T21:00:00.000Z', '2020-11-22T21:00:00.000Z'),
(11, 'Europe', 'Sofia Rossi', 251000, '2021-01-11T11:34:42.000Z', NULL),
(12, 'Middle East and North Africa', 'Ahmed Hassan', 243000, '2018-01-16T11:35:19.000Z', '2023-08-22T11:35:31.000Z'),
(13, 'Middle East and North Africa', 'Layla Fadel', 248000, '2023-08-30T11:35:31.000Z', NULL),
(14, 'North America', 'Michael Johnson', 244000, '2018-01-07T11:36:26.000Z', '2021-07-01T11:36:44.000Z'),
(15, 'North America', 'Emily Clark', 249000, '2021-07-20T11:36:44.000Z', '2024-02-07T11:37:03.000Z'),
(16, 'North America', 'Jacob Martinez', 450000, '2024-02-28T11:37:03.000Z', NULL),
(17, 'Sub-Saharan Africa', 'Kwame Mensah', 243000, '2018-02-01T11:37:35.000Z', '2022-12-16T11:37:42.000Z'),
(18, 'Sub-Saharan Africa', 'Thandiwe Ndlovu', 149000, '2023-01-11T11:37:42.000Z', NULL);