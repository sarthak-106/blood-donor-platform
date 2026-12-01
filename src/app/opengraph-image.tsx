import { ImageResponse } from 'next/og';

export const runtime = 'edge';
export const alt = 'LifeLink — Emergency Blood Matching & Donor Registry';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '64px',
          background: 'linear-gradient(135deg, #050507 0%, #111116 60%, #2a0a0d 100%)',
          color: '#ffffff',
          fontFamily: 'sans-serif',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
          <div
            style={{
              width: '72px',
              height: '72px',
              borderRadius: '18px',
              background: 'linear-gradient(135deg, #EF4444 0%, #B91C1C 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '38px',
              fontWeight: 900,
              boxShadow: '0 10px 30px rgba(229, 57, 53, 0.35)',
            }}
          >
            🩸
          </div>
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <div style={{ display: 'flex', alignItems: 'baseline', fontSize: '42px', fontWeight: 900, letterSpacing: '-0.02em' }}>
              <span>Life</span>
              <span style={{ color: '#EF4444' }}>Link</span>
            </div>
            <span style={{ fontSize: '18px', color: '#9ca3af' }}>Verified Blood Donor Network</span>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', maxWidth: '900px' }}>
          <div style={{ fontSize: '56px', fontWeight: 900, lineHeight: 1.12, letterSpacing: '-0.02em' }}>
            Every Second Counts. Connect With Verified Blood Donors in Real Time.
          </div>
          <div style={{ fontSize: '24px', color: '#d1d5db', lineHeight: 1.4 }}>
            Emergency SOS Dispatch • Live Donor GPS Tracking • AI Blood Group Guide • 24×7 Blood Banks
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderTop: '1px solid rgba(255,255,255,0.12)', paddingTop: '24px' }}>
          <div style={{ display: 'flex', gap: '28px', fontSize: '20px', color: '#fca5a5', fontWeight: 700 }}>
            <span>100% Voluntary & Free</span>
            <span>•</span>
            <span>Privacy Protected</span>
            <span>•</span>
            <span>India-Wide Network</span>
          </div>
          <div style={{ fontSize: '20px', color: '#9ca3af' }}>blood-donor-platform-2gef.vercel.app</div>
        </div>
      </div>
    ),
    { ...size }
  );
}
