CREATE TABLE records (
  owner TEXT NOT NULL,
  campus INTEGER NOT NULL,
  revision INTEGER NOT NULL,
  data TEXT NOT NULL,
  PRIMARY KEY (owner, campus)
);
