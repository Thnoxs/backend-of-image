import "dotenv/config";
import fs from "node:fs";
import { TelegramClient } from "teleproto";
import { StringSession } from "teleproto/sessions";
import { createInterface } from "node:readline/promises";
import { stdin, stdout, env } from "node:process";

const apiId = Number(env.apiId);
const apiHash = env.apiHash;

const sessionsString = new StringSession(env.TG_SESSION || "");

export const client = new TelegramClient(sessionsString, apiId, apiHash);

const rl = createInterface({
  input: stdin,
  output: stdout,
});

export const Logged = () =>
  client.start({
    phoneNumber: async () => {
      const number = await rl.question(`1. Enter your phone Number: `);
      return `+91${number}`;
    },
    phoneCode: async () => {
      return await rl.question(`2. An OTP has been sent to your account: `);
    },
    password: async (hint) => {
      return await rl.question(`3. Enter your 2F password (Hint:${hint}): `);
    },
    onError: (error) => {
      console.error(`⚠️: ${error.message}`);
      return false;
    },
  });

if (!env.TG_SESSION) {
  const sessions = client.session.save();
  if (sessions)
    fs.appendFile("./.env", `TG_SESSION=${sessions}`, "utf-8", () => {
      console.log(`The session string has been saved in the .env file.`);
    });
}
