import React, { useRef, useState } from 'react';
import { ArrowUpRight, Mail, MapPin, Phone } from 'lucide-react';
import { CRM_ENABLED, InquiryError, newSubmissionId, phoneLabel, sendInquiry, telHref, useSite } from '../services/site';
import './Inquiry.css';

type Status = 'idle' | 'sending' | 'sent' | 'email' | 'failed';

export const ContactFooter: React.FC = () => {
  const { contact } = useSite();
  const [status, setStatus] = useState<Status>('idle');
  const [error, setError] = useState('');
  // Jedno číslo na jeden vyplněný formulář: opakované kliknutí nezaloží poptávku dvakrát.
  const submissionId = useRef(newSubmissionId());
  const mailHref = `mailto:${contact.email}`;

  const values = (form: HTMLFormElement) => {
    const data = new FormData(form);
    const field = (name: string) => String(data.get(name) || '').trim();
    return { name: field('name'), phone: field('phone'), email: field('email'), message: field('message'), website: field('website'), consent: data.get('consent') === 'on' };
  };

  const prepareEmail = (form: HTMLFormElement) => {
    const { name, phone, email, message } = values(form);
    const body = [`Jméno: ${name}`, `Telefon: ${phone || 'Neuveden'}`, `E-mail: ${email}`, '', message].join('\n');
    window.location.href = `${mailHref}?subject=${encodeURIComponent('Poptávka z webu FLACH')}&body=${encodeURIComponent(body)}`;
    setStatus('email');
  };

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    if (!CRM_ENABLED) { prepareEmail(form); return; }
    if (status === 'sending') return;
    setStatus('sending');
    setError('');
    try {
      await sendInquiry(submissionId.current, { form: 'kontakt', ...values(form) });
      form.reset();
      submissionId.current = newSubmissionId();
      setStatus('sent');
    } catch (cause) {
      if (cause instanceof InquiryError) { setError(cause.message); setStatus('idle'); }
      else setStatus('failed');
    }
  };

  return (
    <section id="contact" className="contact-section" aria-labelledby="contact-title">
      <div className="contact-layout">
        <div className="contact-copy">
          <p className="contact-eyebrow"><span aria-hidden="true" /> POJĎME TO PROBRAT</p>
          <h2 id="contact-title">Váš projekt začíná rozhovorem.</h2>
          <p className="contact-intro">Nová koupelna, stavba nebo instalace. Řekněte nám, co plánujete, a společně najdeme další krok.</p>
          <div className="contact-details">
            <div className="contact-detail"><Phone aria-hidden="true" /><div><span>Zavolejte nám</span><a className="contact-phone" href={telHref(contact.phone)}>{phoneLabel(contact.phone)} <ArrowUpRight aria-hidden="true" /></a>{contact.hours && <p>{contact.hours}</p>}</div></div>
            <div className="contact-detail"><Mail aria-hidden="true" /><div><span>Napište nám</span><a href={mailHref}>{contact.email} <ArrowUpRight aria-hidden="true" /></a></div></div>
            <div className="contact-detail"><MapPin aria-hidden="true" /><div><span>Zastavte se u nás</span><address>{contact.street}<br />{contact.city}</address></div></div>
          </div>
        </div>
        <div className="contact-form-card">
          <p className="contact-form-eyebrow">NEZÁVAZNÝ PRVNÍ KROK</p>
          <h3>Co máte v plánu?</h3>
          <p className="contact-form-intro">{CRM_ENABLED ? 'Napište nám pár vět. Ozveme se vám zpět.' : 'Napište nám pár vět. Připravíme z nich e-mail.'}</p>
          <form className="contact-form" onSubmit={submit} onInput={() => { if (status === 'sent' || status === 'failed') setStatus('idle'); }}>
            <div className="contact-form-row">
              <div className="field-group"><label htmlFor="contact-name">Vaše jméno</label><input id="contact-name" name="name" autoComplete="name" required maxLength={100} type="text" placeholder="Jan Novák" /></div>
              <div className="field-group"><label htmlFor="contact-phone">Telefon <span>nepovinné</span></label><input id="contact-phone" name="phone" autoComplete="tel" maxLength={30} type="tel" placeholder="+420" /></div>
            </div>
            <div className="field-group"><label htmlFor="contact-email">E-mail</label><input id="contact-email" name="email" autoComplete="email" required maxLength={254} type="email" placeholder="vas@email.cz" /></div>
            <div className="field-group"><label htmlFor="contact-message">Váš záměr</label><textarea id="contact-message" name="message" required maxLength={1600} rows={4} placeholder="Plánujeme rekonstrukci koupelny v Litomyšli…" /></div>
            {CRM_ENABLED && <>
              <div className="form-trap" aria-hidden="true"><label htmlFor="contact-website">Toto pole nevyplňujte</label><input id="contact-website" name="website" type="text" tabIndex={-1} autoComplete="off" /></div>
              <label className="form-consent"><input type="checkbox" name="consent" required /><span>Souhlasím, aby FLACH s.r.o. použil uvedené údaje k vyřízení této poptávky.</span></label>
            </>}
            {error && <p className="field-error" role="alert">{error}</p>}
            <button type="submit" className="contact-submit" disabled={status === 'sending'}>{!CRM_ENABLED ? 'Připravit e-mail' : status === 'sending' ? 'Odesílám…' : 'Odeslat poptávku'} <ArrowUpRight aria-hidden="true" /></button>
            {!CRM_ENABLED && <p className="contact-privacy">Odeslání dokončíte ve své poštovní aplikaci. Tento web vaše údaje neukládá.</p>}
            {status === 'sent' && <p role="status" className="contact-form-status">Děkujeme, poptávka je u nás. Ozveme se vám co nejdříve.</p>}
            {status === 'failed' && <p role="alert" className="contact-form-status">Poptávku se teď nepodařilo odeslat. Zkuste to prosím znovu, <button type="button" className="form-link" onClick={(event) => { const form = event.currentTarget.form; if (form) prepareEmail(form); }}>pošlete ji e-mailem</button>, nebo zavolejte <a href={telHref(contact.phone)}>{phoneLabel(contact.phone)}</a>.</p>}
            {status === 'email' && <p role="status" className="contact-form-status">Zpráva zatím nebyla odeslána. Dokončete odeslání v poštovní aplikaci. Pokud se neotevřela, napište na <a href={mailHref}>{contact.email}</a> nebo zavolejte <a href={telHref(contact.phone)}>{phoneLabel(contact.phone)}</a>.</p>}
          </form>
        </div>
      </div>
      <footer className="contact-footer">
        <a className="contact-brand" href="#home" aria-label="FLACH – zpět na úvod">FLACH<span>.</span></a>
        <p>© {new Date().getFullYear()} FLACH s.r.o.</p>
        <p>IČO {contact.ico} <span aria-hidden="true">/</span> DIČ {contact.dic}</p>
      </footer>
    </section>
  );
};
