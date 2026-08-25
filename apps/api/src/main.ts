import { NestFactory } from "@nestjs/core";
import { ValidationPipe } from "@nestjs/common";
import { DocumentBuilder, SwaggerModule } from "@nestjs/swagger";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import { AppModule } from "./app.module";
import { ApiExceptionFilter } from "./common/exception.filter";
import { randomUUID } from "node:crypto";

async function bootstrap() {
  const app = await NestFactory.create(AppModule, { cors: false });
  app.use(helmet());
  app.use(cookieParser());
  app.use((req: { requestId?: string; headers: Record<string, string | undefined> }, _res: unknown, next: () => void) => {
    req.requestId = req.headers["x-request-id"] ?? randomUUID();
    next();
  });
  app.useGlobalFilters(new ApiExceptionFilter());
  app.setGlobalPrefix("api/v1", { exclude: ["health", "health/ready", "api/docs"] });
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
  const origins = [process.env.WEB_ORIGIN, process.env.ADMIN_ORIGIN, "http://127.0.0.1:43123", "http://127.0.0.1:43124"].filter(
    Boolean,
  ) as string[];
  app.enableCors({ origin: origins, credentials: true });

  const config = new DocumentBuilder()
    .setTitle("ParkFlow API")
    .setDescription("Smart parking POC API for Istanbul driver, operator, and hardware integrations.")
    .setVersion("1.0")
    .addBearerAuth()
    .build();
  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup("api/docs", app, document);

  const port = Number(process.env.PORT ?? 43120);
  await app.listen(port, "0.0.0.0");
  console.log(`ParkFlow API http://127.0.0.1:${port}`);
}

bootstrap();
