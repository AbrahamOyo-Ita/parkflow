import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
  ForbiddenException,
  SetMetadata,
} from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import { Reflector } from "@nestjs/core";
import type { UserRole } from "@parkflow/types";
import { PrismaService } from "../prisma.service";

export const ROLES_KEY = "roles";
export const Roles = (...roles: UserRole[]) => SetMetadata(ROLES_KEY, roles);
export const IS_PUBLIC = "isPublic";
export const Public = () => SetMetadata(IS_PUBLIC, true);

export type AuthUser = {
  id: string;
  email: string;
  role: UserRole;
  firstName: string;
  lastName: string;
};

@Injectable()
export class AuthGuard implements CanActivate {
  private readonly reflector = new Reflector();

  constructor(
    private readonly jwt: JwtService,
    private readonly prisma: PrismaService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC, [context.getHandler(), context.getClass()]);
    if (isPublic) return true;
    const req = context.switchToHttp().getRequest();
    if (typeof req.path === "string" && (req.path.startsWith("/api/docs") || req.path.startsWith("/health"))) return true;
    const token = this.extractToken(req);
    if (!token) throw new UnauthorizedException({ error: { code: "UNAUTHENTICATED", message: "Sign in required.", requestId: req.requestId } });
    try {
      const payload = await this.jwt.verifyAsync<{ sub: string }>(token, {
        secret: process.env.JWT_ACCESS_SECRET ?? "parkflow-poc-access-secret-change-me",
      });
      const user = await this.prisma.user.findUnique({ where: { id: payload.sub } });
      if (!user || user.status !== "ACTIVE") throw new UnauthorizedException();
      req.user = {
        id: user.id,
        email: user.email,
        role: user.role,
        firstName: user.firstName,
        lastName: user.lastName,
      } satisfies AuthUser;
      const roles = this.reflector.getAllAndOverride<UserRole[]>(ROLES_KEY, [context.getHandler(), context.getClass()]);
      if (roles && !roles.includes(user.role)) {
        throw new ForbiddenException({ error: { code: "FORBIDDEN", message: "Insufficient permissions.", requestId: req.requestId } });
      }
      return true;
    } catch (e) {
      if (e instanceof ForbiddenException) throw e;
      throw new UnauthorizedException({ error: { code: "UNAUTHENTICATED", message: "Session expired.", requestId: req.requestId } });
    }
  }

  private extractToken(req: { headers: Record<string, string | undefined>; cookies?: Record<string, string> }): string | undefined {
    const header = req.headers.authorization;
    if (header?.startsWith("Bearer ")) return header.slice(7);
    return req.cookies?.access_token;
  }
}
