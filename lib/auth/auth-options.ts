import { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/db/prisma";

export const authOptions: NextAuthOptions = {
  secret: process.env.NEXTAUTH_SECRET,
  session: {
    strategy: "jwt",
    maxAge: 8 * 60 * 60, // 8 horas
  },
  pages: {
    signIn: "/login",
    error:  "/login",
  },
  providers: [
    CredentialsProvider({
      name: "credentials",
      credentials: {
        email: { label: "E-mail", type: "email" },
        password: { label: "Senha", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          throw new Error("Informe e-mail e senha.");
        }

        const user = await prisma.user.findUnique({
          where: { email: credentials.email.toLowerCase().trim() },
          include: { area: true, nivel: true },
        });

        if (!user) {
          throw new Error("Credenciais inválidas.");
        }

        if (!user.ativo) {
          throw new Error("Usuário inativo. Contate o administrador.");
        }

        const senhaCorreta = await bcrypt.compare(
          credentials.password,
          user.passwordHash
        );

        if (!senhaCorreta) {
          throw new Error("Credenciais inválidas.");
        }

        return {
          id: String(user.id),
          name: user.nome,
          email: user.email,
          role: user.role,
          areaId: user.areaId,
          nivelId: user.nivelId,
        };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = (user as any).role;
        token.areaId = (user as any).areaId;
        token.nivelId = (user as any).nivelId;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        (session.user as any).id = token.id;
        (session.user as any).role = token.role;
        (session.user as any).areaId = token.areaId;
        (session.user as any).nivelId = token.nivelId;
      }
      return session;
    },
  },
};
