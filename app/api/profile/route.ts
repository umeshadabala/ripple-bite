import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getActiveDb } from '@/lib/db/repository';
import { getRequestAuthContext } from '@/lib/auth/session';
import { foodCategorySchema } from '@/lib/validations/schemas';

const updateProfileSchema = z.object({
  user: z
    .object({
      name: z.string().min(2).max(100),
      phone: z.string().max(40),
      address: z.string().max(200),
      area: z.string().max(80),
      city: z.string().max(80),
      availability: z.string().max(120),
      preferredRadiusKm: z.number().int().min(1).max(100),
      vehicleInfo: z.string().max(120),
    })
    .optional(),
  organisation: z
    .object({
      name: z.string().min(3).max(120),
      description: z.string().min(10).max(500),
      contactName: z.string().min(2).max(100),
      contactPhone: z.string().min(6).max(40),
      address: z.string().min(5).max(200),
      area: z.string().min(2).max(80),
      city: z.string().min(2).max(80),
      acceptedCategories: z.array(foodCategorySchema).min(1),
      totalCapacityServings: z.number().int().min(1).max(5000),
      availableCapacityServings: z.number().int().min(0).max(5000),
      operatingHours: z.string().min(3).max(80),
    })
    .optional(),
});

export async function PATCH(req: Request) {
  const db = getActiveDb();
  const auth = await getRequestAuthContext(db);
  if (!auth) {
    return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
  }

  const body = await req.json();
  const parsed = updateProfileSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? 'Invalid profile payload.' },
      { status: 400 }
    );
  }

  const now = new Date().toISOString();

  db.transaction(() => {
    if (parsed.data.user) {
      const u = parsed.data.user;
      db.run(
        `UPDATE users SET name = ?, phone = ?, address = ?, area = ?, city = ?,
         availability = ?, preferred_radius_km = ?, vehicle_info = ?, updated_at = ?
         WHERE id = ?`,
        [
          u.name,
          u.phone,
          u.address,
          u.area,
          u.city,
          u.availability,
          u.preferredRadiusKm,
          u.vehicleInfo,
          now,
          auth.user.id,
        ]
      );
    }

    if (parsed.data.organisation && auth.user.organisationId) {
      const o = parsed.data.organisation;
      const safeAvail = Math.min(o.totalCapacityServings, o.availableCapacityServings);
      db.run(
        `UPDATE organisations SET name = ?, description = ?, contact_name = ?, contact_phone = ?,
         address = ?, area = ?, city = ?, accepted_categories_json = ?, total_capacity_servings = ?,
         available_capacity_servings = ?, operating_hours = ?, updated_at = ?
         WHERE id = ?`,
        [
          o.name,
          o.description,
          o.contactName,
          o.contactPhone,
          o.address,
          o.area,
          o.city,
          JSON.stringify(o.acceptedCategories),
          o.totalCapacityServings,
          safeAvail,
          o.operatingHours,
          now,
          auth.user.organisationId,
        ]
      );
    }
  });

  return NextResponse.json({ ok: true });
}
