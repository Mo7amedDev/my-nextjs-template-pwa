import bcrypt from "bcryptjs"
import { getServerSession } from "next-auth";
import { headers } from "next/headers";
import { authOptions } from "./auth.config";

export async function hashPassword(password: string) {
  return bcrypt.hash(password, 12)
}

export async function verifyPassword(
  password: string,
  hashed: string
) {
  return bcrypt.compare(password, hashed)
}

async function getCountryFromIP(ip: string) {
  const res = await fetch(`https://ipapi.co/${ip}/json/`, { next: { revalidate: 686400 } });//24h
  const data = await res.json();

  const countryCode = data.country_code;

  return {
    countryCode,
    countryName: data.country_name,
    flag: countryCodeToFlagEmoji(countryCode),
  };
}
async function getCountryFromIP2(ip: string) {
  const res = await fetch(`https://ipwho.is/${ip}`, {
    next: { revalidate: 60 * 60 * 24 * 7 },
  });

  const data = await res.json();

  const countryCode = data.country_code;

  return {
    countryCode,
    countryName: data.country,
    flag: countryCodeToFlagEmoji(countryCode),
  };
}
function countryCodeToFlagEmoji(code: string) {
  return code
    .toUpperCase()
    .replace(/./g, char =>
      String.fromCodePoint(127397 + char.charCodeAt(0))
    );
}
export async function getUserIP() {
  const h = await headers()

  const forwarded = h.get("x-forwarded-for")
  if (forwarded) return forwarded.split(",")[0]

  return h.get("x-real-ip") || "127.0.0.1"
}
export async function getCountryInfo(ip: string) {
  try {
    return await getCountryFromIP(ip)
  }
  catch {
    try {
      return await getCountryFromIP2(ip)
    }
    catch {
      return { countryCode: null, countryName: null, flag: null }
    }
  }
}

export const getServerAuthSession = () => {
  return getServerSession(authOptions)
}