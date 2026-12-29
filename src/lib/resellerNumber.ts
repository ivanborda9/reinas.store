import { prisma } from "./prisma";

/**
 * Numera por orden de inscripción a las revendedoras que todavía no tienen número,
 * siguiendo desde el último asignado. Las que ya tienen número no se tocan.
 * Las de ejemplo del seed (@example.com) quedan sin número.
 */
export async function assignResellerNumbers(): Promise<void> {
  const pending = await prisma.reseller.count({
    where: {
      number: null,
      OR: [{ email: null }, { NOT: { email: { endsWith: "@example.com" } } }],
    },
  });
  if (pending === 0) return;

  try {
    await prisma.$executeRaw`
      WITH pending AS (
        SELECT "id", ROW_NUMBER() OVER (ORDER BY "createdAt", "id") AS position
        FROM "prueba"."Reseller"
        WHERE "number" IS NULL
          AND ("email" IS NULL OR "email" NOT LIKE '%@example.com')
      )
      UPDATE "prueba"."Reseller" AS r
      SET "number" = (SELECT COALESCE(MAX("number"), 0) FROM "prueba"."Reseller") + pending.position
      FROM pending
      WHERE r."id" = pending."id"
    `;
  } catch (error) {
    // Dos cargas simultáneas pueden chocar por el número único: la otra ya numeró,
    // y si quedó alguna sin número se completa en la próxima visita.
    console.error("No se pudieron asignar números de revendedora", error);
  }
}

export function formatResellerNumber(number: number | null): string {
  return number === null ? "—" : String(number).padStart(3, "0");
}
