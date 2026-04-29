import { cronJobs } from "convex/server";
import { api } from "./_generated/api";

const crons = cronJobs();

crons.interval(
  "cleanup expired images",
  { minutes: 5 },
  api.images.cleanupExpired
);

export default crons;
