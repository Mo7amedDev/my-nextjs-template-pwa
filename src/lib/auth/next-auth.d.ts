import { DefaultSession } from "next-auth"

declare module "next-auth" {
  interface Session {
    user: {
      id: string        // ✅ your custom id
      role?: string     // ✅ optional role
      countryCode?: string;
      countryName?: string;
      countryFlag?: string;
    } & DefaultSession["user"] // keep default fields (name, email, image)
  }

  interface User {
    id: string
    role?: string
    countryCode?: string;
    countryName?: string;
    countryFlag?: string;
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id: string
    role?: string
    countryCode?: string;
    countryName?: string;
    countryFlag?: string;
  }
}
