import { directory } from "../../packages/contracts/directory";
import { catalogue } from "./plans";
import { visionInfo, recognize } from "./vision";
import { recipes } from "../../packages/contracts/recipes";
import { readFoods } from "./foods";
import { ConflictException } from "@nestjs/common";
import { state, apply, clearReport, holds } from "./sync";
import {
  register,
  login,
  session,
  logout,
  makeBackup,
  recover,
} from "./sessions";
import type { NestExpressApplication } from "@nestjs/platform-express";
import { join } from "node:path";
import type { IncomingMessage, ServerResponse } from "node:http";
import { guide, coachEnabled } from "./guide";
import { requirePlus } from "./billing";
import { adjust } from "../../packages/engine/recovery";
import { permission } from "./db";
import { reconcile, entitled, expiration } from "./billing";
import { premium } from "../../packages/config";
import { samples, valid } from "../../packages/contracts/catalogue";
import { ForbiddenException, BadRequestException } from "@nestjs/common";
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
import {
  Post,
  Headers,
  Body,
  Param,
  Delete,
  UnauthorizedException,
  NotFoundException,
} from "@nestjs/common";
import { z } from "zod";
import { adult, consent, verify } from "./auth";
import { transaction, record } from "./db";
export async function start(port: number, authenticate = verify) {
  const identity = (auth: string) => {
    if (!auth?.startsWith("Bearer ")) throw new UnauthorizedException();
    const token = auth.slice(7);
    if (token.startsWith("gb_")) return session(db, token);
    return authenticate(token).then((id) => {
      if (id.startsWith("local:")) throw new UnauthorizedException();
      return id;
    });
  };
  const db = connect();
  const products = readFoods();
  const summaries = directory.map(
    ({
      id,
      name,
      category,
      level,
      equipment,
      primaryMuscles,
      secondaryMuscles,
    }) => ({
      id,
      name,
      category,
      level,
      equipment,
      primaryMuscles,
      secondaryMuscles,
    }),
  );
  const byId = new Map(directory.map((move) => [move.id, move]));
  @Controller("v1")
  class Routes {
    @Get("directory")
    directoryIndex() {
      return summaries;
    }
    @Get("directory/:id")
    directoryEntry(@Param("id") id: string) {
      const movement = byId.get(id);
      if (!movement) throw new NotFoundException();
      return movement;
    }
    @Get("preview/exercises")
    async previewExercises() {
      return transaction(db, catalogue);
    }
    @Get("meals/vision")
    async scanInfo(@Headers("authorization") auth: string) {
      await identity(auth);
      return visionInfo();
    }
    @Post("meals/vision")
    async scan(
      @Headers("authorization") auth: string,
      @Headers("idempotency-key") key: string,
      @Body() body: unknown,
    ) {
      return recognize(db, await identity(auth), key, body);
    }
    @Get("recipes") async recipesList(@Headers("authorization") auth: string) {
      await identity(auth);
      return recipes;
    }
    @Get("foods") async foods(@Headers("authorization") auth: string) {
      await identity(auth);
      return products;
    }
    @Get("integrations")
    async importStatus(@Headers("authorization") auth: string) {
      const subject = await identity(auth);
      return (
        await db.query(
          `SELECT data->>'provider' AS provider, count(*)::int AS count,max(created) AS last FROM "Entry" JOIN "Member" ON "memberId"="Member".id WHERE subject=$1 AND kind='import' GROUP BY data->>'provider'`,
          [subject],
        )
      ).rows;
    }
    @Post("clearances")
    async clear(
      @Headers("authorization") auth: string,
      @Headers("idempotency-key") key: string,
      @Body() input: unknown,
    ) {
      return clearReport(db, await identity(auth), key, input);
    }
    @Get("sync")
    async snapshot(@Headers("authorization") auth: string) {
      return state(db, await identity(auth));
    }
    @Post("sync")
    async synchronize(
      @Headers("authorization") auth: string,
      @Headers("idempotency-key") key: string,
      @Body() body: unknown,
    ) {
      return apply(db, await identity(auth), key, body);
    }
    @Post("auth/backup")
    async backup(
      @Headers("authorization") auth: string,
      @Body() input: unknown,
    ) {
      return makeBackup(db, await identity(auth), input);
    }
    @Post("auth/recover")
    recoverAccount(@Body() input: unknown) {
      return recover(db, input);
    }
    @Post("auth/register")
    register(@Body() input: unknown) {
      return register(db, input);
    }
    @Post("auth/login")
    login(@Body() input: unknown) {
      return login(db, input);
    }
    @Post("auth/logout")
    async logout(@Headers("authorization") auth: string) {
      await identity(auth);
      return logout(db, auth.slice(7));
    }
    @Get("coach/status")
    async coachStatus(@Headers("authorization") auth: string) {
      await identity(auth);
      return { enabled: coachEnabled() };
    }
    @Post("coach/messages")
    async messages(
      @Headers("authorization") auth: string,
      @Headers("idempotency-key") key: string,
      @Body() input: unknown,
    ) {
      return guide(db, await identity(auth), input, key);
    }
    @Post("integrations/sync")
    async sync(
      @Headers("authorization") auth: string,
      @Headers("idempotency-key") key: string,
      @Body() body: unknown,
    ) {
      const subject = await identity(auth);
      const sample = z.strictObject({
        provider: z.enum(["healthkit", "health-connect"]),
        device: z.string().min(1).max(100),
        externalId: z.string().min(1).max(128),
        observedAt: z.iso.datetime(),
        type: z.enum(["steps", "sleepMinutes", "weightKg", "workoutMinutes"]),
        value: z.number().nonnegative(),
        origin: z.enum(["gym-buddy", "external"]),
      });
      const batch = Array.isArray(body);
      const samples = z
        .array(sample)
        .min(1)
        .max(100)
        .parse(batch ? body : [body]);
      z.uuid().parse(key);
      return transaction(db, async (c) => {
        await permission(c, subject, "health");
        await requirePlus(c, subject);
        const results = [];
        for (const data of samples) {
          if (data.origin === "gym-buddy") {
            results.push({ ignored: true });
            continue;
          }
          results.push(
            await record(
              c,
              subject,
              JSON.stringify([
                data.provider,
                data.device,
                data.type,
                data.externalId,
              ]),
              "import",
              data,
            ),
          );
        }
        return batch ? results : results[0];
      });
    }
    @Delete("integrations")
    async revoke(
      @Headers("authorization") auth: string,
      @Headers("idempotency-key") key: string,
    ) {
      const subject = await identity(auth);
      return transaction(db, async (c) => {
        const member = (
          await c.query('SELECT id FROM "Member" WHERE subject=$1 FOR UPDATE', [
            subject,
          ])
        ).rows[0];
        if (!member) throw new NotFoundException();
        const current = (
          await c.query(
            `SELECT data FROM "Entry" WHERE "memberId"=$1 AND kind='consent' ORDER BY created DESC LIMIT 1`,
            [member.id],
          )
        ).rows[0];
        await record(c, subject, z.uuid().parse(key), "consent", {
          ...current.data,
          health: false,
        });
        await c.query(
          `DELETE FROM "Entry" WHERE "memberId"=$1 AND kind='import'`,
          [member.id],
        );
        return { revoked: true };
      });
    }
    @Post("recovery/checkins")
    async recovery(
      @Headers("authorization") auth: string,
      @Headers("idempotency-key") key: string,
      @Body() body: unknown,
    ) {
      const subject = await identity(auth);
      const count = z.number().int().nonnegative();
      const input = z
        .strictObject({
          pain: z.boolean(),
          fatigue: z.boolean(),
          misses: count,
          top: count,
          rir: count,
          gap: count,
          hours: count,
        })
        .parse(body);
      return transaction(db, async (c) => {
        await permission(c, subject, "training");
        const receipt = await record(
          c,
          subject,
          z.uuid().parse(key),
          "recovery",
          input,
        );
        return {
          ...receipt,
          adjustment: (await holds(c, subject)).length
            ? adjust({ ...input, pain: true })
            : input.pain || (await entitled(c, subject))
              ? adjust(input)
              : null,
        };
      });
    }
    @Get("entitlements")
    async access(@Headers("authorization") auth: string) {
      const plusUntil = await expiration(db, await identity(auth));
      const plus = plusUntil > Date.now();
      return { plus, plusUntil, capabilities: plus ? premium : [] };
    }
    @Post("webhooks/billing")
    webhook(@Headers("authorization") auth: string, @Body() body: unknown) {
      return reconcile(db, auth, body);
    }
    @Post("workouts/:id/sets")
    async logSet(
      @Headers("authorization") auth: string,
      @Headers("idempotency-key") key: string,
      @Param("id") id: string,
      @Body() input: unknown,
    ) {
      const subject = await identity(auth);
      const data = z
        .strictObject({
          move: z.string().trim().min(1).max(100),
          reps: z.number().int().min(1).max(999),
          kg: z.number().min(0).max(1000),
        })
        .parse(input);
      return transaction(db, async (c) => {
        await permission(c, subject, "training");
        return record(c, subject, z.uuid().parse(key), "set", {
          workout: z.uuid().parse(id),
          ...data,
        });
      });
    }
    @Get("exercises")
    async exercises() {
      return (
        await db.query(
          'SELECT metadata FROM "Exercise" WHERE published ORDER BY id',
        )
      ).rows
        .map((r) => r.metadata)
        .filter((e) => valid(e) && e.published === true);
    }
    @Get("admin/templates")
    async templates(@Headers("authorization") auth: string) {
      const subject = await identity(auth);
      if (
        !process.env.CATALOGUE_EDITOR_UID ||
        subject !== process.env.CATALOGUE_EDITOR_UID
      )
        throw new ForbiddenException();
      return samples.map((move) => ({ ...move, published: false }));
    }
    @Get("admin/exercises")
    async drafts(@Headers("authorization") auth: string) {
      const subject = await identity(auth);
      if (
        !process.env.CATALOGUE_EDITOR_UID ||
        subject !== process.env.CATALOGUE_EDITOR_UID
      )
        throw new ForbiddenException();
      return (
        await db.query('SELECT metadata,version FROM "Exercise" ORDER BY id')
      ).rows;
    }
    @Post("admin/exercises")
    async publish(
      @Headers("authorization") auth: string,
      @Headers("idempotency-key") key: string,
      @Body() body: unknown,
    ) {
      const subject = await identity(auth);
      if (subject !== process.env.CATALOGUE_EDITOR_UID)
        throw new ForbiddenException();
      const input = z
        .strictObject({
          version: z.number().int().positive(),
          exercise: z.strictObject({
            id: z.string().trim().min(1).max(80),
            title: z.string().max(100),
            cue: z.string(),
            caption: z.string(),
            licence: z.string(),
            regression: z.string(),
            region: z.string(),
            equipment: z.string(),
            seated: z.boolean(),
            impact: z.enum(["low", "high"]),
            pattern: z.string(),
            published: z.boolean(),
          }),
        })
        .parse(body);
      const e = input.exercise;
      if (e.published && !valid(e)) throw new BadRequestException();
      return transaction(db, async (c) => {
        const receipt = await record(
          c,
          subject,
          z.uuid().parse(key),
          "catalogue",
          input,
        );
        const result = await c.query(
          'INSERT INTO "Exercise"(id,version,metadata,published) VALUES($1,$2,$3,$4) ON CONFLICT(id) DO UPDATE SET version=excluded.version,metadata=excluded.metadata,published=excluded.published WHERE "Exercise".version+1=excluded.version',
          [e.id, input.version, e, e.published],
        );
        if (!result.rowCount) {
          const same = await c.query(
            'SELECT 1 FROM "Exercise" WHERE id=$1 AND version=$2 AND metadata=$3::jsonb',
            [e.id, input.version, e],
          );
          if (!same.rowCount) throw new ConflictException();
        }
        return receipt;
      });
    }
    @Post("onboarding/complete")
    async join(
      @Headers("authorization") auth: string,
      @Headers("idempotency-key") key: string,
      @Body() body: unknown,
    ) {
      const subject = await identity(auth);
      const input = z.strictObject({ dob: z.iso.date(), consent }).parse(body);
      adult(input.dob);
      return transaction(db, async (c) => {
        await c.query(
          'INSERT INTO "Member"(subject) VALUES($1) ON CONFLICT DO NOTHING',
          [subject],
        );
        return record(
          c,
          subject,
          z.uuid().parse(key),
          "consent",
          input.consent,
        );
      });
    }
    @Post("analytics")
    async usage(
      @Headers("authorization") auth: string,
      @Headers("idempotency-key") key: string,
      @Body() body: unknown,
    ) {
      const subject = await identity(auth);
      const event = z
        .strictObject({
          event: z.enum(["plan_open", "library_open", "settings_open"]),
        })
        .parse(body);
      return transaction(db, async (c) => {
        await permission(c, subject, "analytics");
        return record(c, subject, z.uuid().parse(key), "analytics", event);
      });
    }
    @Post("consent")
    async change(
      @Headers("authorization") auth: string,
      @Headers("idempotency-key") key: string,
      @Body() body: unknown,
    ) {
      const subject = await identity(auth);
      const next = consent.parse(body);
      return transaction(db, async (c) => {
        const result = await record(
          c,
          subject,
          z.uuid().parse(key),
          "consent",
          next,
        );
        if (!next.analytics)
          await c.query(
            `DELETE FROM "Entry" USING "Member" WHERE "memberId"="Member".id AND subject=$1 AND kind='analytics'`,
            [subject],
          );
        return result;
      });
    }
    @Get("privacy/export")
    async history(@Headers("authorization") auth: string) {
      const subject = await identity(auth);
      return (
        await db.query(
          'SELECT e.id,e.kind,e.data,e.created FROM "Entry" e JOIN "Member" m ON m.id=e."memberId" WHERE m.subject=$1 ORDER BY e.created',
          [subject],
        )
      ).rows;
    }
    @Get("entries/:id")
    async entry(
      @Headers("authorization") auth: string,
      @Param("id") id: string,
    ) {
      const subject = await identity(auth);
      const row = (
        await db.query(
          'SELECT e.kind,e.data,e.created FROM "Entry" e JOIN "Member" m ON m.id=e."memberId" WHERE m.subject=$1 AND e.id=$2',
          [subject, z.uuid().parse(id)],
        )
      ).rows[0];
      if (!row) throw new NotFoundException();
      return row;
    }
    @Delete("account")
    async remove(@Headers("authorization") auth: string) {
      const subject = await identity(auth);
      await transaction(db, async (c) => {
        if (
          (await c.query('DELETE FROM "Member" WHERE subject=$1', [subject]))
            .rowCount
        )
          await c.query('INSERT INTO "Audit"(action) VALUES($1)', ["delete"]);
      });
      return { deleted: true };
    }
    @Get("health") async health() {
      await db.query("SELECT 1");
      return { ok: true };
    }
  }
  @Module({ controllers: [Routes] })
  class Api {}
  await migrate(db);
  const app = await NestFactory.create<NestExpressApplication>(Api, {
    logger: false,
  });
  if (process.env.WEB_ORIGIN)
    app.enableCors({
      origin: new URL(process.env.WEB_ORIGIN).origin,
      allowedHeaders: ["Authorization", "Content-Type", "Idempotency-Key"],
      methods: ["GET", "POST", "DELETE"],
    });
  // This development API uses a single process on loopback.
  let windowStart = Date.now();
  const requests = new Map<string, number>();
  app.use((req: IncomingMessage, res: ServerResponse, next: () => void) => {
    res.setHeader("Cache-Control", "no-store");
    res.setHeader("X-Content-Type-Options", "nosniff");
    if (Date.now() - windowStart >= 60000) {
      requests.clear();
      windowStart = Date.now();
    }
    const ip = req.socket.remoteAddress ?? "unknown";
    const count = (requests.get(ip) ?? 0) + 1;
    requests.set(ip, count);
    if (count > 120) {
      res.writeHead(429, {
        "Content-Type": "application/json",
        "Retry-After": "60",
      });
      res.end(
        JSON.stringify({
          code: "HTTP_429",
          message: "Retry later",
          details: [],
        }),
      );
      return;
    }
    next();
  });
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
  if (process.env.CATALOGUE_EDITOR_UID)
    app.useStaticAssets(join(__dirname, "../admin/public"), {
      prefix: "/editor/",
      index: "index.html",
      extensions: ["html"],
    });
  if (process.env.SERVE_WEB === "1")
    app.useStaticAssets(join(__dirname, "../mobile/dist"));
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
