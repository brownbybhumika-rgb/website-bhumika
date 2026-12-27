// Vercel Serverless Function: fetches & caches Brown by Bhumika's live Google Reviews
// via Google Places API (New). Never exposes GOOGLE_PLACES_API_KEY to the browser.

const DEFAULT_QUERY = 'Brown by Bhumika Goodluck Chowk FC Road Pune';

async function resolvePlaceId(apiKey) {
  const res = await fetch('https://places.googleapis.com/v1/places:searchText', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Goog-Api-Key': apiKey,
      'X-Goog-FieldMask': 'places.id'
    },
    body: JSON.stringify({
      textQuery: DEFAULT_QUERY,
      maxResultCount: 1
    })
  });

  if (!res.ok) {
    throw new Error(`Place lookup failed (${res.status})`);
  }
  const data = await res.json();
  return data?.places?.[0]?.id || null;
}

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const apiKey = process.env.GOOGLE_PLACES_API_KEY;
  if (!apiKey) {
    res.setHeader('Cache-Control', 'no-store');
    return res.status(200).json({ configured: false, reviews: [] });
  }

  try {
    let placeId = process.env.GOOGLE_PLACE_ID;
    if (!placeId) {
      placeId = await resolvePlaceId(apiKey);
    }

    if (!placeId) {
      return res.status(404).json({ configured: false, error: 'Google Place ID not found', reviews: [] });
    }

    const placeRes = await fetch(`https://places.googleapis.com/v1/places/${encodeURIComponent(placeId)}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'X-Goog-Api-Key': apiKey,
        'X-Goog-FieldMask': 'id,displayName,rating,userRatingCount,googleMapsUri,reviews'
      }
    });

    if (!placeRes.ok) {
      const errText = await placeRes.text();
      return res.status(502).json({
        configured: true,
        error: `Places API error (${placeRes.status})`,
        details: errText.slice(0, 200),
        reviews: []
      });
    }

    const place = await placeRes.json();
    const reviews = (place.reviews || [])
      .filter((r) => (r.text?.text || r.originalText?.text || '').trim().length > 0)
      .map((r, idx) => ({
        id: r.name || `google-rev-${idx}`,
        author: r.authorAttribution?.displayName || 'Google Reviewer',
        authorPhoto: r.authorAttribution?.photoUri || null,
        authorUrl: r.authorAttribution?.uri || null,
        rating: Number(r.rating || 5),
        date: r.relativePublishTimeDescription || 'Google Review',
        source: 'Google Business Profile',
        service: 'Verified Google Review',
        quote: (r.text?.text || r.originalText?.text || '').trim(),
        googleMapsUrl: r.googleMapsUri || place.googleMapsUri || null
      }));

    // Cache at Vercel CDN for 1 hour, serve stale up to 24h while revalidating
    res.setHeader('Cache-Control', 'public, s-maxage=3600, stale-while-revalidate=86400');

    return res.status(200).json({
      configured: true,
      placeId: place.id,
      displayName: place.displayName?.text || 'Brown by Bhumika',
      rating: place.rating ? Number(place.rating).toFixed(1) : '5.0',
      reviewCount: Number(place.userRatingCount || reviews.length),
      googlePlaceUrl: place.googleMapsUri || null,
      reviews
    });
  } catch (err) {
    return res.status(500).json({
      configured: true,
      error: err?.message || 'Failed to fetch Google reviews',
      reviews: []
    });
  }
}
