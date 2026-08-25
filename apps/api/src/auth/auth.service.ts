import { BadRequestException, Injectable, UnauthorizedException } from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import bcrypt from "bcryptjs";
import { PrismaService } from "../prisma.service";
import { registerSchema } from "@parkflow/validation";

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwt: JwtService,
  ) {}

  async login(email: string, password: string) {
    const user = await this.prisma.user.findUnique({ where: { email: email.toLowerCase() } });
    if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
      throw new UnauthorizedException({
        error: { code: "INVALID_CREDENTIALS", message: "Email or password is incorrect.", requestId: "" },
      });
    }
    return this.issue(user.id, user.role, this.safe(user));
  }

  async register(input: unknown) {
    const parsed = registerSchema.parse(input);
    const exists = await this.prisma.user.findUnique({ where: { email: parsed.email.toLowerCase() } });
    if (exists) throw new BadRequestException({ error: { code: "EMAIL_IN_USE", message: "Email already registered.", requestId: "" } });
    const user = await this.prisma.user.create({
      data: {
        firstName: parsed.firstName,
        lastName: parsed.lastName,
        email: parsed.email.toLowerCase(),
        phone: parsed.phone,
        passwordHash: await bcrypt.hash(parsed.password, 10),
        role: "DRIVER",
      },
    });
    return this.issue(user.id, user.role, this.safe(user));
  }

  async refresh(token?: string) {
    if (!token) throw new UnauthorizedException();
    let payload: { sub: string };
    try {
      payload = await this.jwt.verifyAsync<{ sub: string }>(token, {
        secret: process.env.JWT_REFRESH_SECRET ?? "parkflow-poc-refresh-secret-change-me",
      });
    } catch {
      throw new UnauthorizedException();
    }
    const stored = await this.prisma.refreshToken.findFirst({
      where: {
        userId: payload.sub,
        tokenHash: token.slice(-24),
        expiresAt: { gt: new Date() },
      },
      orderBy: { createdAt: "desc" },
    });
    if (!stored) throw new UnauthorizedException();
    await this.prisma.refreshToken.delete({ where: { id: stored.id } }).catch(() => undefined);
    const user = await this.prisma.user.findUniqueOrThrow({ where: { id: payload.sub } });
    return this.issue(user.id, user.role, this.safe(user));
  }

  async me(userId: string) {
    const user = await this.prisma.user.findUniqueOrThrow({
      where: { id: userId },
      include: { vehicles: true, notifications: { orderBy: { createdAt: "desc" }, take: 20 } },
    });
    return { ...this.safe(user), vehicles: user.vehicles, notifications: user.notifications };
  }

  private async issue(userId: string, role: string, user: Record<string, unknown>) {
    const accessToken = await this.jwt.signAsync(
      { sub: userId, role },
      { secret: process.env.JWT_ACCESS_SECRET ?? "parkflow-poc-access-secret-change-me", expiresIn: "8h" },
    );
    const refreshToken = await this.jwt.signAsync(
      { sub: userId, role },
      { secret: process.env.JWT_REFRESH_SECRET ?? "parkflow-poc-refresh-secret-change-me", expiresIn: "7d" },
    );
    await this.prisma.refreshToken.create({
      data: {
        userId,
        tokenHash: refreshToken.slice(-24),
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      },
    });
    return { accessToken, refreshToken, user };
  }

  private safe(user: { passwordHash?: string; [k: string]: unknown }) {
    const { passwordHash: _omit, ...rest } = user;
    return rest;
  }
}
