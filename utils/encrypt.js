import crypto from "node:crypto";
import { promisify } from "node:util";

const scrypt = promisify(crypto.scrypt);

const ALGORITHM = "aes-256-gcm";
const PASSWORD_SALT_LENGTH = 16;
const PASSWORD_KEY_LENGTH = 64;

// Read at call time: dotenv.config() runs after the ES module imports are evaluated.
const getKey = () => {
    const secret = process.env.SECRET_KEY;
    if (!secret) {
        throw new Error("SECRET_KEY environment variable is not set");
    }
    return crypto.createHash("sha256").update(secret).digest();
};

// Output format: iv:authTag:ciphertext (base64)
export const encrypt = (plainText) => {
    const iv = crypto.randomBytes(12);
    const cipher = crypto.createCipheriv(ALGORITHM, getKey(), iv);
    const data = Buffer.concat([cipher.update(String(plainText), "utf8"), cipher.final()]);
    return [iv, cipher.getAuthTag(), data].map((part) => part.toString("base64")).join(":");
};

// Throws if the value is malformed or was encrypted with a different SECRET_KEY
export const decrypt = (cipherText) => {
    const [ivB64, tagB64, dataB64] = cipherText.split(":");
    const decipher = crypto.createDecipheriv(ALGORITHM, getKey(), Buffer.from(ivB64, "base64"));
    decipher.setAuthTag(Buffer.from(tagB64, "base64"));
    return Buffer.concat([
        decipher.update(Buffer.from(dataB64, "base64")),
        decipher.final(),
    ]).toString("utf8");
};

// Random salt is generated per password and stored in the hash as salt:hash
export const hashPassword = async (password) => {
    const salt = crypto.randomBytes(PASSWORD_SALT_LENGTH);
    const derived = await scrypt(password, salt, PASSWORD_KEY_LENGTH);
    return `${salt.toString("base64")}:${derived.toString("base64")}`;
};

export const verifyPassword = async (password, storedHash) => {
    if (typeof password !== "string" || typeof storedHash !== "string") return false;
    const [saltB64, hashB64] = storedHash.split(":");
    if (!saltB64 || !hashB64) return false;
    const expected = Buffer.from(hashB64, "base64");
    const actual = await scrypt(password, Buffer.from(saltB64, "base64"), expected.length);
    return crypto.timingSafeEqual(actual, expected);
};
