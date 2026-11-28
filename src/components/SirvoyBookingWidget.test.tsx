import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { LanguageProvider } from '@/i18n/LanguageContext';
import SirvoyBookingWidget from './SirvoyBookingWidget';
afterEach(cleanup);
describe('Sirvoy data transfer activation', () => {
  it('does not insert the remote booking script until the visitor opens the form', () => {
    const { container } = render(<SirvoyBookingWidget />);
    expect(container.querySelector('script[src*="sirvoy"]')).toBeNull();
    expect(screen.getByText(/ansluter din webbläsare till Sirvoy/)).toBeDefined();
    fireEvent.click(screen.getByRole('button', { name: 'Visa kalender och priser' }));
    expect(container.querySelector('script[src*="sirvoy"]')).not.toBeNull();
  });

  it('explains the data transfer in the visitor language', () => {
    render(<LanguageProvider value="de"><SirvoyBookingWidget /></LanguageProvider>);
    expect(screen.getByText(/verbindet sich Ihr Browser mit Sirvoy/)).toBeDefined();
    expect(screen.getByRole('button', { name: 'Kalender und Preise anzeigen' })).toBeDefined();
  });
});
