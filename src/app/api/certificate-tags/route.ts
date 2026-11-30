import { NextResponse } from 'next/server';
import { getStoredData, saveStoredData } from '@/lib/storage';
import type { TestimonialItem } from '@/components/forms/TestimonialForm';

const DEFAULT_TAGS = [
  'Compliance Certification',
  'Industry Accreditation',
  'Quality & Safety Standard',
  'SNA NEN 4400-1',
  'Tech Sector Certification',
  'Client Certificate',
];

async function getInitialTags(): Promise<string[]> {
  const stored = await getStoredData<string[] | null>('certificateTags', null);
  if (Array.isArray(stored)) {
    return stored;
  }

  const clients = await getStoredData<{ certifications?: TestimonialItem[] }>('clients', {});
  const certs = Array.isArray(clients?.certifications) ? clients.certifications : [];
  const seeded = [...DEFAULT_TAGS];

  for (const cert of certs) {
    const t = cert.tag?.trim();
    if (t && !seeded.some((item) => item.toLowerCase() === t.toLowerCase())) {
      seeded.push(t);
    }
  }

  await saveStoredData('certificateTags', seeded);
  return seeded;
}

export async function GET() {
  try {
    const tags = await getInitialTags();
    return NextResponse.json({ tags });
  } catch {
    return NextResponse.json({ error: 'Failed to fetch certificate tags' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const name = typeof body.name === 'string' ? body.name.trim() : '';
    if (!name) {
      return NextResponse.json({ error: 'Tag name is required' }, { status: 400 });
    }

    const tags = await getInitialTags();
    const exists = tags.some((t) => t.toLowerCase() === name.toLowerCase());
    if (!exists) {
      tags.push(name);
      await saveStoredData('certificateTags', tags);
    }

    return NextResponse.json({ success: true, tags });
  } catch {
    return NextResponse.json({ error: 'Failed to add certificate tag' }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  try {
    const body = await request.json();
    const oldName = typeof body.oldName === 'string' ? body.oldName.trim() : '';
    const newName = typeof body.newName === 'string' ? body.newName.trim() : '';
    if (!oldName || !newName) {
      return NextResponse.json({ error: 'Both oldName and newName are required' }, { status: 400 });
    }

    const isDefault = DEFAULT_TAGS.some(
      (t) => t.toLowerCase() === oldName.toLowerCase()
    );
    if (isDefault) {
      return NextResponse.json({ error: 'Default tags cannot be edited' }, { status: 400 });
    }

    const tags = await getInitialTags();
    const hasNewAlready = tags.some(
      (t) => t.toLowerCase() === newName.toLowerCase() && t.toLowerCase() !== oldName.toLowerCase()
    );

    const updated = tags
      .map((t) => (t.toLowerCase() === oldName.toLowerCase() ? (hasNewAlready ? null : newName) : t))
      .filter((t): t is string => Boolean(t));

    await saveStoredData('certificateTags', updated);

    // Update any certificates currently using the renamed tag
    const clients = await getStoredData<{ certifications?: TestimonialItem[]; [key: string]: any }>('clients', {});
    if (Array.isArray(clients?.certifications)) {
      let changed = false;
      const updatedCerts = clients.certifications.map((cert) => {
        if (cert.tag?.trim().toLowerCase() === oldName.toLowerCase()) {
          changed = true;
          return { ...cert, tag: newName };
        }
        return cert;
      });
      if (changed) {
        await saveStoredData('clients', { ...clients, certifications: updatedCerts });
      }
    }

    return NextResponse.json({ success: true, tags: updated });
  } catch {
    return NextResponse.json({ error: 'Failed to update certificate tag' }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const name = searchParams.get('name')?.trim() || '';
    if (!name) {
      return NextResponse.json({ error: 'Tag name is required' }, { status: 400 });
    }

    const isDefault = DEFAULT_TAGS.some(
      (t) => t.toLowerCase() === name.toLowerCase()
    );
    if (isDefault) {
      return NextResponse.json({ error: 'Default tags cannot be removed' }, { status: 400 });
    }

    const tags = await getInitialTags();
    const updated = tags.filter((t) => t.toLowerCase() !== name.toLowerCase());
    await saveStoredData('certificateTags', updated);

    return NextResponse.json({ success: true, tags: updated });
  } catch {
    return NextResponse.json({ error: 'Failed to delete certificate tag' }, { status: 500 });
  }
}
