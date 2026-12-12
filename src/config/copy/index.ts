import { globalCopy } from "./global";
import { s0Copy } from "./s0";
import { s1Copy } from "./s1";
import { s2aCopy } from "./s2a";
import { s2bCopy } from "./s2b";
import { s2cCopy } from "./s2c";
import { s3Copy } from "./s3";
import { s4aCopy } from "./s4a";
import { s4bCopy } from "./s4b";
import { s4cCopy } from "./s4c";
import { s4dCopy } from "./s4d";
import { s5Copy } from "./s5";
import { s6Copy } from "./s6";
import { s7Copy } from "./s7";
import { s8Copy } from "./s8";
import { s9Copy } from "./s9";

export const COPY = {
  global: globalCopy,
  s0: s0Copy,
  s1: s1Copy,
  s2a: s2aCopy,
  s2b: s2bCopy,
  s2c: s2cCopy,
  s3: s3Copy,
  s4a: s4aCopy,
  s4b: s4bCopy,
  s4c: s4cCopy,
  s4d: s4dCopy,
  s5: s5Copy,
  s6: s6Copy,
  s7: s7Copy,
  s8: s8Copy,
  s9: s9Copy,
} as const;
