import { supabase } from '../services/supabase.js';

export async function getUserCampaigns() {

    const { data, error } = await supabase
        .from('campaign_members')
        .select(`
            role,
            campaigns (
                id,
                name,
                description
            )
        `);

    if (error) {
        throw error;
    }

    return data;
}