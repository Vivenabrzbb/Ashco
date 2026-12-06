'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Header } from '@/components/Header';
import { useCart } from '@/components/CartProvider';
import {
  COLLECTION_MAX_SUBTOTAL_PENCE,
  COLLECTION_POINT,
  formatGBP,
  MAX_ORDER_SUBTOTAL_PENCE,
  MIN_ORDER_SUBTOTAL_PENCE,
  type FulfilmentMethod,
} from '@/lib/types';

export default function CheckoutPage() {
  const { lines, subtotalPence, clear } = useCart();
  const router = useRouter();

  // Collection is for orders of £500 or less (and the £100 minimum still applies).
  const collectionAvailable = subtotalPence <= COLLECTION_MAX_SUBTOTAL_PENCE;

  const [form, setForm] = useState({
    customer_name: '',
    customer_email: '',
    customer_phone: '',
    address_line1: '',
    address_line2: '',
    city: '',
    county: '',
    postcode: '',
    order_notes: '',
  });
  const [fulfilment, setFulfilment] = useState<FulfilmentMethod>(
    collectionAvailable ? 'collection' : 'delivery'
  );
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const belowMin = subtotalPence < MIN_ORDER_SUBTOTAL_PENCE;
  const aboveMax = subtotalPence > MAX_ORDER_SUBTOTAL_PENCE;
  const outOfRange = belowMin || aboveMax;

  function update(field: keyof typeof form, value: string) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (belowMin) {
      setError(
        `Minimum order is £100 before VAT. Add ${formatGBP(
          MIN_ORDER_SUBTOTAL_PENCE - subtotalPence
        )} more to your basket.`
      );
      return;
    }
    if (aboveMax) {
      setError('Maximum order is £10,000 before VAT. Please remove items from your basket.');
      return;
    }

    setSubmitting(true);

    try {
      const res = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          fulfilment_method: fulfilment,
          // For collection there is no delivery address — the API records
          // the collection point instead. Only send address fields for delivery.
          ...(fulfilment === 'collection'
            ? { address_line1: '', address_line2: '', city: '', county: '', postcode: '' }
            : {}),
          items: lines.map((l) => ({ product_id: l.product_id, quantity: l.quantity })),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Something went wrong. Please try again.');
        setSubmitting(false);
        return;
      }

      clear();
      router.push(`/order-confirmation/${data.orderId}`);
    } catch {
      setError('Could not reach the server. Please check your connection and try again.');
      setSubmitting(false);
    }
  }

  if (lines.length === 0) {
    return (
      <div className="min-h-screen">
        <Header />
        <div className="mx-auto max-w-xl px-6 py-24 text-center text-ash">
          <p className="mb-4">Your cart is empty.</p>
          <Link href="/" className="font-bold text-signal hover:underline">
            Browse stock →
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <Header />
      <div className="mx-auto max-w-2xl px-6 py-16">
        <h1 className="mb-2 font-display text-3xl font-extrabold text-paper">
          {fulfilment === 'collection' ? 'Collection details' : 'Delivery details'}
        </h1>
        <p className="mb-2 text-ash">
          We&apos;ll generate an invoice and send it to you. Ashco Wholesale will contact you to
          confirm the order and arrange payment.
        </p>
        <p className="mb-10 text-sm font-medium text-signal">
          Invoice-only checkout — pay by invoice after your order is confirmed. No card payment is
          taken online.
        </p>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <span className="mb-2 block text-sm font-medium text-ash">
              How would you like to get your order? <span className="text-signal">*</span>
            </span>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2" role="radiogroup">
              <label
                className={`cursor-pointer rounded-2xl border-2 p-4 transition ${
                  fulfilment === 'collection'
                    ? 'border-paper bg-panel'
                    : 'border-line bg-panel opacity-90 hover:border-ash'
                }`}
              >
                <input
                  type="radio"
                  name="fulfilment"
                  value="collection"
                  checked={fulfilment === 'collection'}
                  disabled={!collectionAvailable}
                  onChange={() => setFulfilment('collection')}
                  className="sr-only"
                />
                <span className="block font-display font-bold text-paper">Collect from shop</span>
                <span className="mt-1 block text-sm text-ash">
                  {COLLECTION_POINT.name}
                  <br />
                  {COLLECTION_POINT.address_line1}, {COLLECTION_POINT.city}{' '}
                  {COLLECTION_POINT.postcode}
                  <br />
                  Tel: {COLLECTION_POINT.phone}
                </span>
                <span className="mt-2 block text-sm font-medium text-signal">
                  No delivery fee — free to collect
                </span>
                {!collectionAvailable && (
                  <span className="mt-2 block text-sm text-ash">
                    Collection is for orders of £500 or less.
                  </span>
                )}
              </label>

              <label
                className={`cursor-pointer rounded-2xl border-2 p-4 transition ${
                  fulfilment === 'delivery'
                    ? 'border-paper bg-panel'
                    : 'border-line bg-panel opacity-90 hover:border-ash'
                }`}
              >
                <input
                  type="radio"
                  name="fulfilment"
                  value="delivery"
                  checked={fulfilment === 'delivery'}
                  onChange={() => setFulfilment('delivery')}
                  className="sr-only"
                />
                <span className="block font-display font-bold text-paper">Deliver to me</span>
                <span className="mt-1 block text-sm text-ash">
                  Delivered personally by the shop — not a courier.
                </span>
                <span className="mt-2 block text-sm font-medium text-signal">
                  No delivery charge is added at checkout. The delivery charge will be confirmed
                  when the shop contacts you to confirm your order.
                </span>
              </label>
            </div>
            {!collectionAvailable && (
              <p className="mt-3 text-sm text-ash">
                Your order is over £500, so it will be delivered personally by the shop.
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field label="Full name" required>
              <input
                required
                value={form.customer_name}
                onChange={(e) => update('customer_name', e.target.value)}
                className="input"
                placeholder="Jordan Smith"
              />
            </Field>
            <Field label="Email" required>
              <input
                required
                type="email"
                value={form.customer_email}
                onChange={(e) => update('customer_email', e.target.value)}
                className="input"
                placeholder="jordan@company.co.uk"
              />
            </Field>
          </div>

          <Field label="Phone">
            <input
              value={form.customer_phone}
              onChange={(e) => update('customer_phone', e.target.value)}
              className="input"
              placeholder="07123 456789"
            />
          </Field>

          {fulfilment === 'delivery' && (
            <>
              <Field label="Address line 1" required>
                <input
                  required
                  value={form.address_line1}
                  onChange={(e) => update('address_line1', e.target.value)}
                  className="input"
                  placeholder="14 Warehouse Road"
                />
              </Field>

              <Field label="Address line 2">
                <input
                  value={form.address_line2}
                  onChange={(e) => update('address_line2', e.target.value)}
                  className="input"
                  placeholder="Unit 3"
                />
              </Field>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Field label="Town / City" required>
                  <input
                    required
                    value={form.city}
                    onChange={(e) => update('city', e.target.value)}
                    className="input"
                    placeholder="Coventry"
                  />
                </Field>
                <Field label="County">
                  <input
                    value={form.county}
                    onChange={(e) => update('county', e.target.value)}
                    className="input"
                    placeholder="Warwickshire"
                  />
                </Field>
              </div>

              <Field label="Postcode" required>
                <input
                  required
                  value={form.postcode}
                  onChange={(e) => update('postcode', e.target.value.toUpperCase())}
                  className="input"
                  placeholder="CV1 5FB"
                />
              </Field>
            </>
          )}

          {fulfilment === 'collection' && (
            <div className="rounded-2xl border border-line bg-panel p-5">
              <p className="text-sm text-ash">
                You&apos;ll collect your order from{' '}
                <span className="font-bold text-paper">{COLLECTION_POINT.name}</span>,{' '}
                {COLLECTION_POINT.address_line1}, {COLLECTION_POINT.city}{' '}
                {COLLECTION_POINT.postcode}. The shop will contact you to confirm when it&apos;s
                ready.
              </p>
            </div>
          )}

          <Field label="Order notes">
            <textarea
              value={form.order_notes}
              onChange={(e) => update('order_notes', e.target.value)}
              className="input"
              rows={3}
              placeholder="Please leave at the front desk…"
            />
          </Field>

          <div className="rounded-2xl border border-line bg-panel p-5">
            <div className="flex items-center justify-between">
              <span className="text-ash">{lines.length} item{lines.length > 1 ? 's' : ''}</span>
              <span className="font-display text-xl font-extrabold text-signal">
                {formatGBP(subtotalPence)}
              </span>
            </div>
            <p className="mt-2 text-sm text-ash">
              You pay the subtotal above.{' '}
              {fulfilment === 'collection'
                ? 'No delivery charge — collect from the shop.'
                : 'No delivery charge is added at checkout. The delivery charge will be confirmed when the shop contacts you.'}
            </p>
          </div>

          {belowMin && (
            <p className="rounded-xl border border-signal/40 bg-signal/10 p-4 text-sm text-signal">
              Minimum order is £100 before VAT. Add{' '}
              {formatGBP(MIN_ORDER_SUBTOTAL_PENCE - subtotalPence)} more to check out.
            </p>
          )}
          {aboveMax && (
            <p className="rounded-xl border border-signal/40 bg-signal/10 p-4 text-sm text-signal">
              Maximum order is £10,000 before VAT. Please remove items to check out.
            </p>
          )}

          {error && (
            <p className="rounded-xl border border-signal/40 bg-signal/10 p-4 text-sm text-signal">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting || outOfRange}
            className="w-full rounded-full bg-signal py-4 text-center font-display font-bold text-ink transition hover:bg-signalDim disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting ? 'Placing order…' : 'Place order & generate invoice'}
          </button>
        </form>
      </div>

      <style>{`
        .input {
          width: 100%;
          background: #FFFFFF;
          border: 1px solid #E4E1D8;
          border-radius: 0.75rem;
          padding: 0.75rem 1rem;
          color: #141414;
        }
        .input:focus {
          outline: 2px solid #FF6000;
          border-color: #FF6000;
        }
      `}</style>
    </div>
  );
}

function Field({
  label,
  required,
  children,
}: {
  label: string;
  required?: boolean;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm font-medium text-ash">
        {label} {required && <span className="text-signal">*</span>}
      </span>
      {children}
    </label>
  );
}
