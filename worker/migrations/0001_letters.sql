-- What the form sends, until `npm run inbox` has moved it to our own file.
CREATE TABLE letters (
  id TEXT PRIMARY KEY,
  received TEXT NOT NULL,
  code TEXT NOT NULL,
  country TEXT NOT NULL,
  published TEXT NOT NULL,
  figure TEXT NOT NULL,
  map TEXT NOT NULL,
  how TEXT NOT NULL,
  name TEXT NOT NULL,
  email TEXT NOT NULL
);
