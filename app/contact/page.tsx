'use client';

import { useState } from 'react';
import { PublicFooter, PublicHeader } from '@/components/layout/public-chrome';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';

export default function ContactPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [sent, setSent] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSent(true);
    setName('');
    setEmail('');
    setMessage('');
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FBF6EC] text-[#14201A]">
      <PublicHeader />
      <main className="flex-1 max-w-2xl w-full mx-auto px-4 sm:px-6 py-14 space-y-6">
        <h1 className="font-display text-3xl font-semibold">Contact Ripple-Bite</h1>
        <p className="text-sm text-[#5E6B62]">
          Questions about onboarding a food provider, NGO, or volunteer team? Send us a note.
        </p>

        {sent ? (
          <div className="bg-[#DDEFE3] border border-[#CBE3D4] text-[#0F3D2E] text-xs px-4 py-3 rounded-lg">
            Thank you! Your message has been recorded for the Arbiter Hacks V1 team.
          </div>
        ) : null}

        <Card>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4 text-xs">
              <div>
                <label htmlFor="contact-name" className="block font-medium mb-1">
                  Your Name
                </label>
                <input
                  id="contact-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full h-9 px-3 border border-[#BFCBC2] rounded-lg bg-white"
                />
              </div>
              <div>
                <label htmlFor="contact-email" className="block font-medium mb-1">
                  Email Address
                </label>
                <input
                  id="contact-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full h-9 px-3 border border-[#BFCBC2] rounded-lg bg-white"
                />
              </div>
              <div>
                <label htmlFor="contact-msg" className="block font-medium mb-1">
                  Message
                </label>
                <textarea
                  id="contact-msg"
                  required
                  rows={4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="w-full p-3 border border-[#BFCBC2] rounded-lg bg-white"
                />
              </div>
              <Button type="submit" variant="primary" size="md">
                Send Message
              </Button>
            </form>
          </CardContent>
        </Card>
      </main>
      <PublicFooter />
    </div>
  );
}
