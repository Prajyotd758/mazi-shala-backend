import app from "./app.js";
import { env } from "./config/env.js";
import { connectDB } from "./config/db.js"; // your actual import

async function start() {
  await connectDB();
  app.listen(env.PORT, () => console.log(`Listening on ${env.PORT}`));
}

start().catch((err) => {
  console.error(err);
  process.exit(1);
});
