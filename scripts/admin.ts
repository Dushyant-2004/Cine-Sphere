import mongoose from "mongoose";
import { db, Users } from "../lib/db";
import { email } from "../lib/validation";
async function promote() {
  if (process.env.NODE_ENV === "production") throw Error("Development only");
  const address = email.parse(process.argv[2]);
  await db();
  const user = await Users.findOneAndUpdate(
    { email: address },
    { role: "admin" },
  );
  if (!user) throw Error("Register this email in the app first.");
  console.log("Development admin role assigned.");
}
promote()
  .catch((e) => {
    console.error(e.message);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
