import fs from 'node:fs/promises';
import path from 'node:path';
import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { getHybridConfig } from '@/lib/config/env';
import { getHybridAuthUser } from '@/lib/auth/hybrid-auth';
import { generateId } from '@/lib/utils/format';

const ALLOWED_MIME = new Set(['image/jpeg', 'image/png', 'image/webp']);
const ALLOWED_EXT = new Set(['jpg', 'jpeg', 'png', 'webp']);
const MAX_BYTES = 2 * 1024 * 1024; // 2 MB

export async function POST(req: Request) {
  try {
    const { user, dataMode } = await getHybridAuthUser();
    if (!user) {
      return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
    }

    const formData = await req.formData();
    const file = formData.get('file');
    const bucket = String(formData.get('bucket') || 'food-images');

    if (!(file instanceof File)) {
      return NextResponse.json({ error: 'Image file is required.' }, { status: 400 });
    }
    if (!ALLOWED_MIME.has(file.type)) {
      return NextResponse.json(
        { error: 'Only JPEG, PNG, and WebP images are permitted.' },
        { status: 400 }
      );
    }
    const ext = file.name.split('.').pop()?.toLowerCase() || '';
    if (!ALLOWED_EXT.has(ext)) {
      return NextResponse.json({ error: 'Invalid file extension.' }, { status: 400 });
    }
    if (file.size > MAX_BYTES) {
      return NextResponse.json({ error: 'File exceeds 2 MB limit.' }, { status: 400 });
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const fileName = `${generateId()}.${ext}`;

    if (dataMode === 'sqlite') {
      const targetDir = path.resolve(process.cwd(), 'public/uploads/demo');
      await fs.mkdir(targetDir, { recursive: true });
      await fs.writeFile(path.join(targetDir, fileName), buffer);
      return NextResponse.json({ ok: true, url: `/uploads/demo/${fileName}` }, { status: 201 });
    }

    // Live mode: Supabase Storage
    const cfg = getHybridConfig('live');
    const safeBucket = ['food-images', 'org-images', 'avatars'].includes(bucket)
      ? bucket
      : 'food-images';
    const client = createClient(cfg.supabaseUrl, cfg.supabaseServiceRoleKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    });

    const storagePath = `${user.id}/${fileName}`;
    const { error } = await client.storage
      .from(safeBucket)
      .upload(storagePath, buffer, { contentType: file.type, upsert: false });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    const { data: pub } = client.storage.from(safeBucket).getPublicUrl(storagePath);
    return NextResponse.json({ ok: true, url: pub.publicUrl }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Upload failed.' },
      { status: 500 }
    );
  }
}
