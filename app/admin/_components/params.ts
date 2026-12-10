// Reads the numeric id from an edit page URL. Returns null when it is not a whole number.
export async function readId(params: Promise<{ id: string }>) {
  const { id } = await params;
  const value = Number(id);
  return Number.isInteger(value) && value > 0 ? value : null;
}
