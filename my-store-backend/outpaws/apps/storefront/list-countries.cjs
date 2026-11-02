const { Client } = require("pg");
const c = new Client({
  connectionString: "postgres://postgres:Fre3b%40ndz@localhost/outpaws-db",
});
c
  .connect()
  .then(async () => {
    try {
      await c.query('DROP DATABASE IF EXISTS "outpaws_seedtest"');
    } catch (e) {}
    await c.query('CREATE DATABASE "outpaws_seedtest"');
    const r = await c.query(
      "SELECT datname FROM pg_database WHERE datname LIKE 'outpaws%'"
    );
    require("fs").writeFileSync(
      require("path").join(__dirname, "countries.txt"),
      r.rows.map((x) => x.datname).join("\n") + "\n"
    );
    process.exit(0);
  })
  .catch((e) => {
    require("fs").writeFileSync(
      require("path").join(__dirname, "countries.txt"),
      "ERR " + e.message + "\n"
    );
    process.exit(1);
  });

