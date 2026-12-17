import { ImageResponse } from 'next/og';

export const OG_SIZE = { width: 1200, height: 630 };

interface OgCardOptions {
  badge: string;
  title: string;
  subtitle: string;
  cta: string;
}

export function renderOgCard({ badge, title, subtitle, cta }: OgCardOptions) {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          backgroundColor: '#2D8659',
          color: '#FFFFFF',
          padding: '56px 64px',
          fontFamily: 'sans-serif',
        }}
      >
        {/* Topo: Logo + Badge */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <div
              style={{
                width: '64px',
                height: '64px',
                borderRadius: '999px',
                backgroundColor: '#FFFFFF',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '32px',
                fontWeight: 800,
                color: '#2D8659',
              }}
            >
              BV
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', lineHeight: 1.05 }}>
              <span style={{ fontSize: '20px', fontWeight: 800, color: '#FFD23F', letterSpacing: '0.06em' }}>
                BORA
              </span>
              <span style={{ fontSize: '26px', fontWeight: 800, color: '#FFFFFF', letterSpacing: '0.04em' }}>
                VIZINHO
              </span>
            </div>
          </div>

          <div
            style={{
              backgroundColor: '#FFD23F',
              color: '#4A4A4A',
              fontSize: '20px',
              fontWeight: 800,
              padding: '10px 22px',
              borderRadius: '999px',
            }}
          >
            {badge}
          </div>
        </div>

        {/* Centro: Título e subtítulo */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '18px', maxWidth: '980px' }}>
          <div style={{ fontSize: '56px', fontWeight: 800, lineHeight: 1.12 }}>
            {title}
          </div>
          <div style={{ fontSize: '28px', color: '#E8F5EE', lineHeight: 1.35 }}>
            {subtitle}
          </div>
        </div>

        {/* Rodapé: Bairro + CTA */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ fontSize: '22px', color: '#E8F5EE', fontWeight: 600 }}>
            Sideral e Coqueiro • Belém-PA
          </div>
          <div
            style={{
              backgroundColor: '#FF6B35',
              color: '#FFFFFF',
              fontSize: '24px',
              fontWeight: 800,
              padding: '14px 28px',
              borderRadius: '12px',
            }}
          >
            {cta}
          </div>
        </div>
      </div>
    ),
    OG_SIZE,
  );
}
