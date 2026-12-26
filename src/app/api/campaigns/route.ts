import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseServerClient } from '@/lib/supabase';

export async function GET(request: NextRequest) {
  try {
    const supabase = getSupabaseServerClient();
    if (!supabase) {
      return NextResponse.json({ campaigns: [] });
    }

    const userId = request.cookies.get('user_id')?.value;
    const searchParams = request.nextUrl.searchParams;
    const campaignId = searchParams.get('campaignId');

    // If specific campaign logs requested
    if (campaignId) {
      const { data: logs, error: logsErr } = await supabase
        .from('email_logs')
        .select('*')
        .eq('campaign_id', campaignId)
        .order('sent_at', { ascending: false });

      if (logsErr) {
        return NextResponse.json({ error: logsErr.message }, { status: 500 });
      }

      return NextResponse.json({ logs: logs || [] });
    }

    // List recent campaigns
    let query = supabase
      .from('campaigns')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(20);

    if (userId) {
      query = query.eq('user_id', userId);
    }

    const { data: campaigns, error } = await query;

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ campaigns: campaigns || [] });
  } catch (error: unknown) {
    console.error('Error fetching campaigns:', error);
    return NextResponse.json({ campaigns: [] });
  }
}
