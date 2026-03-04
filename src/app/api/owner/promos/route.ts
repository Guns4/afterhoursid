import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/app/api/auth/[...nextauth]/route';
import { createPromo, updatePromo, deletePromo, getVenuePromos, Promo } from '@/lib/promo-service';

// GET /api/owner/promos - Get promos for owner's venues
export async function GET(request: NextRequest) {
  try {
    const session = await auth();
    
    // Check authentication
    if (!session || !session.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Only owners and admins can access
    const userRole = (session.user as any).role;
    if (userRole !== 'OWNER' && userRole !== 'ADMIN') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const venueId = request.nextUrl.searchParams.get('venueId');
    
    if (!venueId) {
      return NextResponse.json({ error: 'Venue ID required' }, { status: 400 });
    }

    const promos = await getVenuePromos(venueId);
    
    return NextResponse.json({ promos });
  } catch (error) {
    console.error('[API] Error fetching promos:', error);
    return NextResponse.json({ error: 'Failed to fetch promos' }, { status: 500 });
  }
}

// POST /api/owner/promos - Create new promo
export async function POST(request: NextRequest) {
  try {
    const session = await auth();
    
    if (!session || !session.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const userRole = (session.user as any).role;
    if (userRole !== 'OWNER' && userRole !== 'ADMIN') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const body = await request.json();
    
    const newPromo = await createPromo({
      venueId: body.venueId,
      venueName: body.venueName,
      title: body.title,
      description: body.description,
      imageUrl: body.imageUrl,
      discount: body.discount,
      startDate: body.startDate,
      endDate: body.endDate,
      tier: body.tier,
      position: body.position,
      isActive: body.isActive ?? true,
    });

    return NextResponse.json({ promo: newPromo }, { status: 201 });
  } catch (error) {
    console.error('[API] Error creating promo:', error);
    return NextResponse.json({ error: 'Failed to create promo' }, { status: 500 });
  }
}

// PUT /api/owner/promos - Update promo
export async function PUT(request: NextRequest) {
  try {
    const session = await auth();
    
    if (!session || !session.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const userRole = (session.user as any).role;
    if (userRole !== 'OWNER' && userRole !== 'ADMIN') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const body = await request.json();
    
    if (!body.id) {
      return NextResponse.json({ error: 'Promo ID required' }, { status: 400 });
    }

    const updatedPromo = await updatePromo(body.id, body.updates);

    if (!updatedPromo) {
      return NextResponse.json({ error: 'Promo not found' }, { status: 404 });
    }

    return NextResponse.json({ promo: updatedPromo });
  } catch (error) {
    console.error('[API] Error updating promo:', error);
    return NextResponse.json({ error: 'Failed to update promo' }, { status: 500 });
  }
}

// DELETE /api/owner/promos - Delete promo
export async function DELETE(request: NextRequest) {
  try {
    const session = await auth();
    
    if (!session || !session.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const userRole = (session.user as any).role;
    if (userRole !== 'OWNER' && userRole !== 'ADMIN') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const promoId = request.nextUrl.searchParams.get('id');
    
    if (!promoId) {
      return NextResponse.json({ error: 'Promo ID required' }, { status: 400 });
    }

    const success = await deletePromo(promoId);

    if (!success) {
      return NextResponse.json({ error: 'Promo not found' }, { status: 404 });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('[API] Error deleting promo:', error);
    return NextResponse.json({ error: 'Failed to delete promo' }, { status: 500 });
  }
}
