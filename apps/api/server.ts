import "reflect-metadata";
import {
  Controller,
  Module,
  Get,
  HttpException,
  ArgumentsHost,
} from "@nestjs/common";
import { NestFactory } from "@nestjs/core";
import { SwaggerModule, DocumentBuilder } from "@nestjs/swagger";
import { ZodError } from "zod";
import { connect, migrate } from "./db";
const db = connect();
@Controller("v1")
class Routes {
  @Get("health") async health() {
    await db.query("SELECT 1");
    return { ok: true };
  }
}
@Module({ controllers: [Routes] })
class Api {}
export async function start(port: number) {
  await migrate(db);
  const app = await NestFactory.create(Api, { logger: false });
  app.useGlobalFilters({
    catch(error: unknown, host: ArgumentsHost) {
      const status =
        error instanceof HttpException
          ? error.getStatus()
          : error instanceof ZodError
            ? 400
            : 500;
      console.warn(JSON.stringify({ status }));
      host
        .switchToHttp()
        .getResponse()
        .status(status)
        .json({
          code: "HTTP_" + status,
          message: status === 500 ? "Internal error" : "Request rejected",
          details: [],
        });
    },
  });
  SwaggerModule.setup(
    "docs",
    app,
    SwaggerModule.createDocument(
      app,
      new DocumentBuilder()
        .setTitle("Gym Buddy")
        .setVersion("1")
        .addBearerAuth()
        .build(),
    ),
  );
  await app.listen(port, "127.0.0.1");
  return { app, db };
}
if (require.main === module)
  start(Number(process.env.PORT ?? 3100)).catch(() => {
    console.error("Startup failed. Check database configuration.");
    process.exit(1);
  });
