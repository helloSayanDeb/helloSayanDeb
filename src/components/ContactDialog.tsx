'use client';

import React, { useEffect, useRef, useState, useTransition } from 'react';
import { ContactState, submitContactAction } from '@/app/actions/contact';
import { CustomSelect } from './CustomSelect';
import { useSite } from './SiteContext';
import { ArrowUpRightIcon, CloseIcon } from './SiteIcons';

const DOMAIN_OPTIONS = [
  { value: 'Full-Stack Web Application', label: 'Full-Stack Web Application' },
  { value: 'Systems & Developer Tooling', label: 'Systems & Developer Tooling' },
  { value: 'Computer Vision & ML', label: 'Computer Vision & ML' },
  { value: 'Quantitative Modeling', label: 'Quantitative Modeling' },
  { value: 'Open Source Collaboration', label: 'Open Source Collaboration' },
] as const;

export function ContactDialog() {
  const { isEnquireOpen, closeEnquire } = useSite();
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const sentRef = useRef<HTMLDivElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  const [name, setName] = useState('');
  const [org, setOrg] = useState('');
  const [email, setEmail] = useState('');
  const [projectType, setProjectType] = useState<string>(DOMAIN_OPTIONS[0].value);
  const [message, setMessage] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [sentMessage, setSentMessage] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    const dlg = dialogRef.current;
    if (!dlg) return;
    if (isEnquireOpen) {
      if (!dlg.open) dlg.showModal();
    } else if (dlg.open) {
      dlg.close();
    }
  }, [isEnquireOpen]);

  const handleClose = () => {
    setErrorMsg(null);
    setSentMessage(null);
    closeEnquire();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!name.trim() || name.trim().length < 2) {
      setErrorMsg('Please enter your name (at least 2 characters).');
      return;
    }
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setErrorMsg('Please provide a valid email address.');
      return;
    }
    if (!message.trim() || message.trim().length < 10) {
      setErrorMsg('Please share a short brief (at least 10 characters).');
      return;
    }

    const formData = new FormData();
    formData.append('name', name.trim());
    formData.append('email', email.trim());
    formData.append(
      'projectType',
      org.trim() ? `${projectType} (${org.trim()})` : projectType
    );
    formData.append('message', message.trim());

    startTransition(async () => {
      try {
        const res: ContactState = await submitContactAction(null, formData);
        if (res.success) {
          setSentMessage(res.message);
          setName('');
          setOrg('');
          setEmail('');
          setProjectType(DOMAIN_OPTIONS[0].value);
          setMessage('');
          if (textareaRef.current) {
            textareaRef.current.style.height = '';
          }
          setTimeout(() => sentRef.current?.focus(), 20);
        } else {
          setErrorMsg(res.message || 'Please check the highlighted fields.');
        }
      } catch {
        setErrorMsg(
          'Network error submitting inquiry. You can reach out directly at sayandeb2006@gmail.com.'
        );
      }
    });
  };

  return (
    <dialog
      ref={dialogRef}
      className="sd-dialog sd-dialog-sm"
      aria-labelledby="sd-enquire-title"
      onCancel={(e) => {
        e.preventDefault();
        handleClose();
      }}
      onClick={(e) => {
        if (e.target === dialogRef.current) handleClose();
      }}
    >
      <div className="sd-dbox sd-dbox-single">
        <button
          type="button"
          className="sd-xbtn"
          aria-label="Close contact dialog"
          onClick={handleClose}
        >
          <CloseIcon />
        </button>

        <div className="sd-dtxt">
          <div className="sd-dtxt-head">
            <p className="sd-eyebrow">Get in touch</p>
            <h2 id="sd-enquire-title" style={{ marginTop: '10px' }}>
              Start a conversation with Sayan.
            </h2>
          </div>
          <p className="sd-lead" style={{ marginTop: '10px', fontSize: '15px' }}>
            Open to software developer internships, open-source collaboration,
            and full-stack engineering. Direct email:{' '}
            <a
              href="mailto:sayandeb2006@gmail.com"
              className="sd-inline-link"
            >
              sayandeb2006@gmail.com
            </a>
          </p>

          {sentMessage ? (
            <div ref={sentRef} className="sd-sent" role="status" tabIndex={-1}>
              <p>{sentMessage}</p>
              <button
                type="button"
                className="sd-btn sd-btn-primary sd-btn-sm"
                style={{ marginTop: '14px' }}
                onClick={handleClose}
              >
                Done
              </button>
            </div>
          ) : (
            <form className="sd-form" onSubmit={handleSubmit} noValidate>
              {errorMsg && (
                <div className="sd-form-err" role="alert">
                  {errorMsg}
                </div>
              )}

              <label>
                Your name
                <input
                  name="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  autoComplete="name"
                  placeholder="Ada Lovelace"
                />
              </label>

              <label>
                Organization or team (optional)
                <input
                  name="organization"
                  value={org}
                  onChange={(e) => setOrg(e.target.value)}
                  autoComplete="organization"
                  placeholder="Company, team, or open-source group"
                />
              </label>

              <label>
                Email
                <input
                  name="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  autoComplete="email"
                  placeholder="you@domain.com"
                />
              </label>

              <CustomSelect
                name="projectType"
                label="Domain"
                options={DOMAIN_OPTIONS}
                value={projectType}
                onChange={setProjectType}
              />

              <label>
                Message
                <textarea
                  ref={textareaRef}
                  name="message"
                  value={message}
                  rows={4}
                  onChange={(e) => {
                    setMessage(e.target.value);
                    const el = e.currentTarget;
                    el.style.height = 'auto';
                    el.style.height = `${Math.min(220, Math.max(112, el.scrollHeight))}px`;
                  }}
                  required
                  placeholder="Share details about the role, project, or collaboration..."
                />
              </label>

              <button
                className="sd-btn sd-btn-primary"
                type="submit"
                disabled={isPending}
              >
                {isPending ? 'Sending...' : 'Send inquiry'}
                <ArrowUpRightIcon />
              </button>
            </form>
          )}
        </div>
      </div>
    </dialog>
  );
}
