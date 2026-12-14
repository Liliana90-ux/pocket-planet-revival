export type TipAmount = 1 | 3 | 5;
export function simulateSupport(
  amount: TipAmount,
  confirmed: boolean,
): { ok: boolean; message: string } {
  if (!confirmed || ![1, 3, 5].includes(amount))
    return { ok: false, message: 'Please confirm this demo tip first.' };
  return {
    ok: true,
    message: `Your $${amount} demo gesture made our little garden glow. No payment was taken.`,
  };
}
