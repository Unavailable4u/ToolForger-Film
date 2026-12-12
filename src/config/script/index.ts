import { mergeScripts } from "./types";
import { S2A_SCRIPT } from "./s2a";
import { S2B_SCRIPT } from "./s2b";
import { S2C_SCRIPT } from "./s2c";
import { S3_SCRIPT } from "./s3";
import { S4A_SCRIPT } from "./s4a";
import { S4B_SCRIPT } from "./s4b";
import { S4C_SCRIPT } from "./s4c";
import { S4D_SCRIPT } from "./s4d";
import { S5_SCRIPT } from "./s5";
import { S6_SCRIPT } from "./s6";
import { S7_SCRIPT } from "./s7";

export type { CallPin, ClockPin, DashStep, Marker, PartScript } from "./types";

export const FILM_SCRIPT = mergeScripts([
  S2A_SCRIPT,
  S2B_SCRIPT,
  S2C_SCRIPT,
  S3_SCRIPT,
  S4A_SCRIPT,
  S4B_SCRIPT,
  S4C_SCRIPT,
  S4D_SCRIPT,
  S5_SCRIPT,
  S6_SCRIPT,
  S7_SCRIPT,
]);
