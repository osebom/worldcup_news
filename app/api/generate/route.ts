import { NextRequest, NextResponse } from 'next/server';
import { generateMagazineCover } from '../../../lib/magazine-generator';

export async function POST(request: NextRequest) {
  try {
    const { query } = await request.json();
    
    if (!query || typeof query !== 'string') {
      return NextResponse.json(
        { error: 'Query parameter is required' },
        { status: 400 }
      );
    }
    
    console.log('Received generation request for:', query);
    
    const coverData = await generateMagazineCover(query);
    
    return NextResponse.json({ success: true, data: coverData });
  } catch (error) {
    console.error('Error generating magazine cover:', error);
    return NextResponse.json(
      { 
        error: 'Failed to generate magazine cover',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}
