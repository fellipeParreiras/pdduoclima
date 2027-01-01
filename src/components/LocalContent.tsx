import styled from 'styled-components';
import {
  CLIMATE_FEATURES,
  COMPANY_NAME,
  CONTACT_PHONE_DISPLAY,
  CONTACT_PHONE_TEL_URL,
  WHATSAPP_URL,
  scrollToSection,
} from '../scripts';

/**
 * Local SEO + trust content below the quote form.
 *
 * The page previously never named a city, so search engines had no signal
 * for "instalador ar condicionado em BH" or "manutenção ar condicionado
 * Contagem". Copy here stays strictly to what is known: services already
 * offered on the site and the BH + Contagem service area. No invented
 * address, CNPJ, hours, prices or testimonials — those depend on Pedro.
 */

const Section = styled.section`
  position: relative;
  width: 100%;
  padding: 126px 24px 72px;
  background: linear-gradient(180deg, #f7fbff 0%, #eef4f9 100%);
  color: ${({ theme }) => theme.colors.inkPrimary};

  @media (max-width: ${({ theme }) => theme.breakpoints.sm}) {
    padding: 82px 16px 48px;
  }
`;

const Container = styled.div`
  width: 100%;
  max-width: ${({ theme }) => theme.spacing.containerMax};
  margin: 0 auto;
`;

const Kicker = styled.p`
  font-size: 0.78125rem;
  font-weight: 600;
  letter-spacing: 0.02em;
  color: ${({ theme }) => theme.colors.accent};
  margin-bottom: 8px;
`;

const Heading = styled.h2`
  font-size: clamp(1.5rem, 2.7vw, 2.2rem);
  font-weight: 700;
  line-height: 1.12;
  letter-spacing: -0.025em;
  max-width: 30ch;
`;

const Lead = styled.p`
  margin-top: 14px;
  font-size: 1rem;
  line-height: 1.6;
  color: ${({ theme }) => theme.colors.inkSecondary};
  max-width: 72ch;

  a {
    font-weight: 600;
    color: ${({ theme }) => theme.colors.accent};
    white-space: nowrap;
  }

  @media (max-width: ${({ theme }) => theme.breakpoints.sm}) {
    font-size: 0.88rem;
    line-height: 1.45;
    margin-top: 8px;
  }
`;

const ServiceGrid = styled.div`
  margin-top: 32px;
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 16px;

  @media (max-width: ${({ theme }) => theme.breakpoints.lg}) {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  @media (max-width: ${({ theme }) => theme.breakpoints.sm}) {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 8px;
    margin-top: 16px;
  }
`;

const ServiceCard = styled.article`
  background-color: ${({ theme }) => theme.colors.canvasSurface};
  border: 1px solid ${({ theme }) => theme.colors.borderHairline};
  border-radius: ${({ theme }) => theme.radii.lg};
  padding: 20px;

  @media (max-width: ${({ theme }) => theme.breakpoints.sm}) {
    padding: 12px;
  }
`;

const ServiceTitle = styled.h3`
  font-size: 1.0625rem;
  font-weight: 700;
  letter-spacing: -0.01em;
  margin-bottom: 8px;
`;

const ServiceSummary = styled.p`
  font-size: 0.90625rem;
  line-height: 1.55;
  color: ${({ theme }) => theme.colors.inkSecondary};
`;

const ServiceMetric = styled.p`
  margin-top: 12px;
  font-family: ${({ theme }) => theme.fonts.mono};
  font-size: 0.8125rem;
  font-weight: 500;
  color: ${({ theme }) => theme.colors.accent};
`;

const AreaBox = styled.div`
  margin-top: 28px;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  background-color: ${({ theme }) => theme.colors.canvasDark};
  color: ${({ theme }) => theme.colors.inkInverse};
  border-radius: ${({ theme }) => theme.radii.xl};
  padding: 24px;

  @media (max-width: ${({ theme }) => theme.breakpoints.sm}) {
    margin-top: 14px;
    padding: 14px;
    gap: 10px;
  }
`;

const AreaText = styled.p`
  font-size: 0.96875rem;
  line-height: 1.55;
  max-width: 58ch;

  strong {
    color: ${({ theme }) => theme.colors.accentCyan};
  }
`;

const CtaRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
`;

const WhatsCta = styled.a`
  display: inline-flex;
  align-items: center;
  padding: 12px 22px;
  border-radius: ${({ theme }) => theme.radii.md};
  background-color: #25d366;
  color: #ffffff;
  font-weight: 600;
  font-size: 0.9375rem;
  transition: background-color ${({ theme }) => theme.transitions.fast};

  &:hover {
    background-color: #1ebe5d;
  }
`;

const QuoteCta = styled.button`
  display: inline-flex;
  align-items: center;
  padding: 12px 22px;
  border-radius: ${({ theme }) => theme.radii.md};
  border: 1px solid ${({ theme }) => theme.colors.borderDarkHairline};
  background: transparent;
  color: ${({ theme }) => theme.colors.inkInverse};
  font-weight: 600;
  font-size: 0.9375rem;
  cursor: pointer;
  transition: border-color ${({ theme }) => theme.transitions.fast};

  &:hover {
    border-color: ${({ theme }) => theme.colors.accentCyan};
  }
`;

const ServicesSection = styled(Section)`
  min-height: 100vh;
  min-height: 100svh;
  min-height: 100dvh;
  display: flex;
  align-items: center;

  @media (max-width: ${({ theme }) => theme.breakpoints.sm}) {
    padding: 82px 14px 20px;
    align-items: flex-start;
  }
`;

const FaqSection = styled(Section)`
  background: ${({ theme }) => theme.colors.canvasSurface};
`;

const FaqList = styled.div`
  margin-top: 28px;
  max-width: 820px;
  display: flex;
  flex-direction: column;
  gap: 12px;
`;

const FaqItem = styled.details`
  border: 1px solid ${({ theme }) => theme.colors.borderHairline};
  border-radius: ${({ theme }) => theme.radii.lg};
  padding: 16px 20px;
  background-color: ${({ theme }) => theme.colors.canvasLight};

  summary {
    cursor: pointer;
    font-family: ${({ theme }) => theme.fonts.display};
    font-weight: 600;
    font-size: 0.96875rem;
    color: ${({ theme }) => theme.colors.inkPrimary};
  }

  p {
    margin-top: 10px;
    font-size: 0.9375rem;
    line-height: 1.6;
    color: ${({ theme }) => theme.colors.inkSecondary};
  }
`;

const Footer = styled.footer`
  width: 100%;
  padding: 56px 24px calc(96px + env(safe-area-inset-bottom, 0px));
  background-color: ${({ theme }) => theme.colors.canvasDark};
  color: ${({ theme }) => theme.colors.inkInverseMuted};

  @media (max-width: ${({ theme }) => theme.breakpoints.sm}) {
    padding: 44px 16px calc(88px + env(safe-area-inset-bottom, 0px));
  }
`;

const FooterGrid = styled.div`
  width: 100%;
  max-width: ${({ theme }) => theme.spacing.containerMax};
  margin: 0 auto;
  display: grid;
  grid-template-columns: 1.4fr 1fr 1fr;
  gap: 32px;

  @media (max-width: ${({ theme }) => theme.breakpoints.md}) {
    grid-template-columns: minmax(0, 1fr);
    gap: 24px;
  }
`;

const FooterBrand = styled.p`
  font-family: ${({ theme }) => theme.fonts.display};
  font-size: 1.375rem;
  font-weight: 700;
  letter-spacing: -0.02em;
  color: ${({ theme }) => theme.colors.inkInverse};
  margin-bottom: 10px;
`;

const FooterText = styled.p`
  font-size: 0.90625rem;
  line-height: 1.6;
  max-width: 42ch;
`;

const FooterHeading = styled.h3`
  font-size: 0.875rem;
  font-weight: 700;
  letter-spacing: 0.02em;
  text-transform: uppercase;
  color: ${({ theme }) => theme.colors.inkInverse};
  margin-bottom: 12px;
`;

const FooterList = styled.ul`
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 8px;
  font-size: 0.90625rem;

  a {
    color: ${({ theme }) => theme.colors.accentCyan};
    font-weight: 600;
  }

  a:hover {
    text-decoration: underline;
  }
`;

const FooterBottom = styled.p`
  width: 100%;
  max-width: ${({ theme }) => theme.spacing.containerMax};
  margin: 36px auto 0;
  padding-top: 20px;
  border-top: 1px solid ${({ theme }) => theme.colors.borderDarkHairline};
  font-size: 0.8125rem;
`;

export const FAQ_ITEMS: Array<{ question: string; answer: string }> = [
  {
    question: 'Quais cidades a PD DuoClima atende?',
    answer:
      'Atendemos Belo Horizonte (BH), Contagem e a região metropolitana, em Minas Gerais, com instalação, manutenção, reparo e higienização de ar-condicionado. Informe seu CEP no orçamento online para confirmarmos o atendimento no seu endereço.',
  },
  {
    question: 'Quais serviços de ar-condicionado vocês fazem?',
    answer:
      'Instalação de aparelhos split e inverter, manutenção preventiva, reparo (manutenção corretiva), limpeza e higienização, desinstalação, substituição de equipamento, projeto de climatização e contrato de manutenção.',
  },
  {
    question: 'Como peço um orçamento de instalação ou manutenção?',
    answer:
      'Use o orçamento online nesta página ou chame no WhatsApp (31) 99537-7762. Informar a marca, o modelo e a capacidade (BTUs) do aparelho, quando souber, ajuda a equipe técnica a montar uma proposta mais precisa.',
  },
  {
    question: 'Vocês trabalham com quais marcas de ar-condicionado?',
    answer:
      'Atendemos as principais marcas do mercado, como LG, Samsung, Midea, Daikin, Gree, Elgin, Fujitsu, Philco e TCL, em aparelhos split e inverter.',
  },
  {
    question: 'Como é feita a instalação?',
    answer:
      'A montagem do aparelho inclui teste de vácuo, estanqueidade e elétrica dedicada.',
  },
];

export function LocalContent() {
  return (
    <>
      <ServicesSection id="servicos" aria-label="Serviços e área de atendimento">
        <Container>
          <Kicker>Área de atendimento · Belo Horizonte, Contagem e região metropolitana</Kicker>
          <Heading>
            Instalação e manutenção de ar-condicionado em BH e Contagem
          </Heading>
          <Lead>
            Procurando um instalador de ar-condicionado em BH ou
            manutenção de ar-condicionado em Contagem? A {COMPANY_NAME}{' '}
            faz todos os serviços nas duas cidades e na região
            metropolitana: atende residências e empresas em Belo
            Horizonte, Contagem e região metropolitana com instalação,
            reparo, manutenção preventiva e higienização de aparelhos split
            e inverter. O orçamento pode ser pedido online, em poucos
            passos, ou direto pelo WhatsApp{' '}
            <a href={CONTACT_PHONE_TEL_URL}>{CONTACT_PHONE_DISPLAY}</a>.
          </Lead>

          <ServiceGrid>
            {CLIMATE_FEATURES.map((feature) => (
              <ServiceCard key={feature.id}>
                <ServiceTitle>
                  {feature.title} de ar-condicionado
                </ServiceTitle>
                <ServiceSummary>{feature.summary}</ServiceSummary>
                <ServiceMetric>{feature.metric}</ServiceMetric>
              </ServiceCard>
            ))}
          </ServiceGrid>

          <AreaBox>
            <AreaText>
              Atendimento em <strong>Belo Horizonte</strong>,{' '}
              <strong>Contagem</strong> e{' '}
              <strong>região metropolitana — MG</strong>. Conte o que seu
              aparelho
              precisa e receba a proposta da equipe técnica pelo WhatsApp.
            </AreaText>
            <CtaRow>
              <WhatsCta
                href={WHATSAPP_URL}
                target="_blank"
                rel="noopener noreferrer"
              >
                Chamar no WhatsApp
              </WhatsCta>
              <QuoteCta
                type="button"
                onClick={() => scrollToSection('orcamento')}
              >
                Orçamento online
              </QuoteCta>
            </CtaRow>
          </AreaBox>
        </Container>
      </ServicesSection>

      <FaqSection id="faq" aria-label="Perguntas frequentes">
        <Container>
          <Kicker>Perguntas frequentes</Kicker>
          <Heading>Dúvidas sobre instalação e manutenção</Heading>
          <FaqList>
            {FAQ_ITEMS.map((item) => (
              <FaqItem key={item.question}>
                <summary>{item.question}</summary>
                <p>{item.answer}</p>
              </FaqItem>
            ))}
          </FaqList>
        </Container>
      </FaqSection>
    </>
  );
}

export function SiteFooter() {
  return (
    <Footer id="rodape">
      <FooterGrid>
        <div>
          <FooterBrand>{COMPANY_NAME}</FooterBrand>
          <FooterText>
            Instalação, manutenção, reparo e higienização de
            ar-condicionado split e inverter em Belo Horizonte, Contagem
            e região metropolitana.
          </FooterText>
        </div>

        <nav aria-label="Serviços">
          <FooterHeading>Serviços</FooterHeading>
          <FooterList>
            <li>Instalação de ar-condicionado</li>
            <li>Manutenção preventiva e corretiva</li>
            <li>Limpeza e higienização</li>
            <li>Desinstalação e substituição</li>
            <li>Projeto e contrato de manutenção</li>
          </FooterList>
        </nav>

        <div>
          <FooterHeading>Contato e área</FooterHeading>
          <FooterList>
            <li>
              Telefone e WhatsApp:{' '}
              <a href={CONTACT_PHONE_TEL_URL}>{CONTACT_PHONE_DISPLAY}</a>
            </li>
            <li>
              <a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer">
                Pedir orçamento no WhatsApp
              </a>
            </li>
            <li>Atendimento em Belo Horizonte, Contagem e região metropolitana — MG</li>
          </FooterList>
        </div>
      </FooterGrid>

      <FooterBottom>
        © {new Date().getFullYear()} {COMPANY_NAME} · Instalação e
        manutenção de ar-condicionado em BH e Contagem.
      </FooterBottom>
    </Footer>
  );
}
