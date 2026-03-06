/** Venmo charge request URL with amount and note pre-filled. */
export function venmoRequestUrl(username: string, amount: number, note: string): string {
  const base = `https://venmo.com/${username.replace(/^@/, '')}`;
  const params = new URLSearchParams({ txn: 'charge', amount: amount.toFixed(2), note: note.slice(0, 200) });
  return `${base}?${params.toString()}`;
}
