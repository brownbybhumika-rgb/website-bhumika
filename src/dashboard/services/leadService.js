import { supabase } from './supabaseClient';

/**
 * INBOUND LEADS & BRIDAL ENQUIRIES PIPELINE SERVICE
 * Supports high-ticket wedding inquiries, pipeline stages, 
 * follow-up date tracking, and 1-click WhatsApp quotes.
 */
export const leadService = {
  // 1. Get all leads
  async getAll() {
    if (!supabase) return { data: [], error: new Error('Supabase client not initialized') };

    const { data, error } = await supabase
      .from('leads_enquiries')
      .select('*')
      .order('created_at', { ascending: false });

    return { data: data || [], error };
  },

  // 2. Create new enquiry
  async create(lead) {
    if (!supabase) return { data: null, error: new Error('Supabase client not initialized') };

    const leadNumber = `LEAD-${new Date().getFullYear()}-${Math.floor(100 + Math.random() * 900)}`;

    const payload = {
      lead_number: leadNumber,
      client_name: lead.clientName,
      client_phone: lead.clientPhone,
      client_email: lead.clientEmail || null,
      service_interest: lead.serviceInterest,
      event_date: lead.eventDate || null,
      estimated_budget: Number(lead.estimatedBudget || 0),
      source: lead.source || 'Instagram DM',
      stage: lead.stage || 'new', // new, contacted, trial_booked, converted, lost
      assigned_staff_name: lead.assignedStaffName || 'Bhumika Chawla',
      next_followup_date: lead.nextFollowupDate || null,
      notes: lead.notes || ''
    };

    const { data, error } = await supabase
      .from('leads_enquiries')
      .insert([payload])
      .select()
      .single();

    return { data, error };
  },

  // 3. Update stage
  async updateStage(leadId, stage) {
    if (!supabase) return { error: new Error('Supabase client not initialized') };

    const { data, error } = await supabase
      .from('leads_enquiries')
      .update({
        stage,
        last_contacted_at: new Date().toISOString()
      })
      .eq('id', leadId)
      .select()
      .single();

    return { data, error };
  },

  // 4. Update details
  async update(leadId, updates) {
    if (!supabase) return { error: new Error('Supabase client not initialized') };

    const payload = {};
    if (updates.clientName) payload.client_name = updates.clientName;
    if (updates.clientPhone) payload.client_phone = updates.clientPhone;
    if (updates.clientEmail !== undefined) payload.client_email = updates.clientEmail;
    if (updates.serviceInterest) payload.service_interest = updates.serviceInterest;
    if (updates.eventDate !== undefined) payload.event_date = updates.eventDate;
    if (updates.estimatedBudget !== undefined) payload.estimated_budget = Number(updates.estimatedBudget);
    if (updates.source) payload.source = updates.source;
    if (updates.stage) payload.stage = updates.stage;
    if (updates.assignedStaffName) payload.assigned_staff_name = updates.assignedStaffName;
    if (updates.nextFollowupDate !== undefined) payload.next_followup_date = updates.nextFollowupDate;
    if (updates.notes !== undefined) payload.notes = updates.notes;

    const { data, error } = await supabase
      .from('leads_enquiries')
      .update(payload)
      .eq('id', leadId)
      .select()
      .single();

    return { data, error };
  },

  // 5. Delete lead
  async delete(leadId) {
    if (!supabase) return { error: new Error('Supabase client not initialized') };

    const { error } = await supabase
      .from('leads_enquiries')
      .delete()
      .eq('id', leadId);

    return { error };
  },

  // 6. Pre-formatted WhatsApp Message Templates for Leads
  formatWhatsAppPrompt(lead, templateType = 'consultation') {
    const firstName = lead.client_name ? lead.client_name.split(' ')[0] : 'there';

    if (templateType === 'consultation') {
      return `Hello ${firstName}! ✨ Warm greetings from *Brown by Bhumika Atelier*, FC Road Pune.

We received your inquiry regarding *${lead.service_interest}* ${lead.event_date ? `for your upcoming date (${new Date(lead.event_date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })})` : ''}.

We would love to invite you for an exclusive 1-on-1 bespoke styling consultation with our Creative Director Bhumika Chawla.

Would you prefer a morning or afternoon slot this week?

Warmly,
*Brown by Bhumika Luxury Studio*
📞 +91 98220 12345`;
    }

    if (templateType === 'trial_reminder') {
      return `Hi ${firstName}! 🌸 Reminder for your bespoke bridal hair & makeup trial at *Brown by Bhumika*!

✨ *Lead ID:* ${lead.lead_number}
📍 *Location:* Brown by Bhumika, FC Road, Shivaji Nagar, Pune
💄 *Stylist In-Charge:* ${lead.assigned_staff_name || 'Bhumika Chawla'}

We have curated your preliminary moodboard. Please bring any fabric swatches or hair accessories you'd like to test. See you soon!`;
    }

    if (templateType === 'quote') {
      return `Dear ${lead.client_name},

Thank you for considering *Brown by Bhumika* for your special celebrations! ✨

Here is your tailored proposal for *${lead.service_interest}*:
• Curated Artist: ${lead.assigned_staff_name || 'Bhumika Chawla (Creative Director)'}
• Estimated Value: ₹${Number(lead.estimated_budget || 0).toLocaleString('en-IN')} (Inclusive of bespoke styling, premium lash & hair extensions, prep sessions)
• Location: FC Road Atelier / On-Location Pune

Kindly confirm your date at your earliest convenience to block the artist's calendar.

Warm regards,
*Atelier Management | Brown by Bhumika*`;
    }

    return `Hello ${firstName}! Touching base from *Brown by Bhumika* regarding your inquiry for ${lead.service_interest}. Please let us know if we can assist you with booking!`;
  }
};
