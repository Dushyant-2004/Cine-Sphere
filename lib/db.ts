import mongoose, { Schema } from "mongoose";
import type { Movie, Cinema, Screen } from "./catalog";
import { env } from "./validation";
let connecting: Promise<typeof mongoose> | undefined;
export async function db() {
  if (!env.MONGODB_URI)
    throw Error("Configure MongoDB and seed the demo to continue.");
  if (!connecting)
    connecting = mongoose
      .connect(env.MONGODB_URI, { serverSelectionTimeoutMS: 4000 })
      .catch((e) => {
        connecting = undefined;
        throw e;
      });
  await connecting;
}
function model<T>(name: string, schema: Schema<T>) {
  return (
    (mongoose.models[name] as mongoose.Model<T>) ||
    mongoose.model<T>(name, schema)
  );
}
const id = { type: String, required: true, unique: true };
export const Movies = model<Movie>(
  "Movie",
  new Schema<Movie>({
    id,
    title: String,
    genre: String,
    language: String,
    minutes: Number,
    rating: String,
    synopsis: String,
    cast: String,
    trailer: String,
    status: String,
    art: String,
    active: Boolean,
  }),
);
export const Cinemas = model<Cinema>(
  "Cinema",
  new Schema<Cinema>({
    id,
    name: String,
    city: String,
    area: String,
    amenities: String,
    active: Boolean,
  }),
);
const ticket = new Schema(
  {
    ref: String,
    requestId: String,
    user: String,
    seats: [String],
    total: Number,
    expires: Number,
    status: String,
    payment: String,
    created: Number,
  },
  { _id: false },
);
const show = new Schema(
  {
    id: String,
    movieId: String,
    title: String,
    cinema: String,
    screen: String,
    start: Number,
    end: Number,
    price: Number,
    rows: Number,
    cols: Number,
    active: Boolean,
    tickets: [ticket],
  },
  { _id: false },
);
const screen = new Schema<Screen>(
  {
    id,
    cinemaId: String,
    name: String,
    rows: Number,
    cols: Number,
    active: Boolean,
    shows: [show],
  },
  { optimisticConcurrency: true },
);
screen.index({ "shows.id": 1 });
screen.index({ "shows.tickets.user": 1 });
screen.index({ "shows.tickets.ref": 1 });
export const Screens = model<Screen>("Screen", screen);
export const Users = model(
  "User",
  new Schema({
    email: { type: String, unique: true, required: true },
    hash: { type: String, required: true },
    role: { type: String, enum: ["customer", "admin"], default: "customer" },
  }),
);
