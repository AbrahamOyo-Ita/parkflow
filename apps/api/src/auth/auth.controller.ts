import { Body, Controller, Get, Post, Req, Res, UseGuards } from "@nestjs/common";
import type { Request, Response } from "express";
import { AuthGuard, AuthUser, Public } from "./auth.guard";
import { AuthService } from "./auth.service";

@Controller("auth")
@UseGuards(AuthGuard)
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  @Public()
  @Post("login")
  async login(@Body() body: { email: string; password: string }, @Res({ passthrough: true }) res: Response) {
    const result = await this.auth.login(body.email, body.password);
    this.setCookies(res, result.accessToken, result.refreshToken);
    return result;
  }

  @Public()
  @Post("register")
  async register(
    @Body() body: { firstName: string; lastName: string; email: string; password: string; phone?: string },
    @Res({ passthrough: true }) res: Response,
  ) {
    const result = await this.auth.register(body);
    this.setCookies(res, result.accessToken, result.refreshToken);
    return result;
  }

  @Public()
  @Post("refresh")
  async refresh(@Body() body: { refreshToken?: string }, @Req() req: Request, @Res({ passthrough: true }) res: Response) {
    const token = body.refreshToken ?? req.cookies?.refresh_token;
    const result = await this.auth.refresh(token);
    this.setCookies(res, result.accessToken, result.refreshToken);
    return result;
  }

  @Post("logout")
  async logout(@Res({ passthrough: true }) res: Response) {
    res.clearCookie("access_token");
    res.clearCookie("refresh_token");
    return { ok: true };
  }

  @Get("me")
  me(@Req() req: Request & { user: AuthUser }) {
    return this.auth.me(req.user.id);
  }

  private setCookies(res: Response, access: string, refresh: string) {
    const secure = process.env.COOKIE_SECURE === "true";
    res.cookie("access_token", access, { httpOnly: true, sameSite: "lax", secure, maxAge: 15 * 60 * 1000 });
    res.cookie("refresh_token", refresh, { httpOnly: true, sameSite: "lax", secure, maxAge: 7 * 24 * 60 * 60 * 1000 });
  }
}
